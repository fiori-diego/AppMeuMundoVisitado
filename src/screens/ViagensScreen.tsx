import { SectionList, Text, View } from 'react-native';
import { lugarPorChave } from '../colecoes';
import { Botao } from '../componentes';
import UFS from '../data/ufs.json';
import { COR, estilo } from '../estilo';
import { confirmar, confirmarRemocao, nomeDoPais, PAISES } from '../paises';
import { separarBase } from '../stats';
import { useVisitados } from '../VisitadosContext';
import ImportarExportar from './ImportarExportar';

interface Item {
  chave: string;
  titulo: string;
  remover: () => void;
}

export default function ViagensScreen() {
  const { visitados, cidades, ufs, lugares, alternar, alternarUF, removerCidade, desmarcarLugar } = useVisitados();
  const porNome = (a: Item, b: Item) => a.titulo.localeCompare(b.titulo, 'pt');

  const itemPais = (iso: string): Item => ({
    chave: iso,
    titulo: nomeDoPais(iso),
    remover: () => confirmarRemocao(iso, cidades.filter((c) => c.paisIso === iso).length, () => alternar(iso)),
  });
  // Territórios (Groenlândia, Hong Kong, Antártida...) ficam numa seção própria: não entram nos 195 do relatório.
  const { base, fora } = separarBase(PAISES, visitados);
  const territorios: Item[] = fora.map(itemPais).sort(porNome);
  const paises: Item[] = base.map(itemPais).sort(porNome);
  // Só os estados marcados por toque; os que contam por causa de uma cidade aparecem na lista de cidades.
  const estados: Item[] = ufs
    .map((sigla) => {
      const nome = UFS.find((u) => u.sigla === sigla)?.nome ?? sigla;
      return { chave: `UF-${sigla}`, titulo: nome, remover: () => confirmar('Desmarcar estado', `Você quer tirar ${nome} da sua lista?`, () => alternarUF(sigla)) };
    })
    .sort(porNome);
  const listaCidades: Item[] = cidades
    .map((c) => {
      const titulo = `${c.nome}${c.uf ? ` (${c.uf})` : ''} – ${nomeDoPais(c.paisIso)}${c.ano ? `, ${c.ano}` : ''}`;
      return {
        chave: c.id,
        titulo,
        remover: () => confirmar('Tirar cidade', `Você quer tirar ${c.nome} da sua lista?`, () => removerCidade(c.id)),
      };
    })
    .sort(porNome);

  const listaLugares: Item[] = lugares
    .map((chave) => {
      const l = lugarPorChave(chave);
      const titulo = l ? `${l.colecao.icone} ${l.item.nome}` : chave;
      return { chave, titulo, remover: () => confirmar('Desmarcar lugar', `Você quer tirar ${l?.item.nome ?? chave} da sua lista?`, () => desmarcarLugar(chave)) };
    })
    .sort(porNome);

  return (
    <SectionList
      style={estilo.tela}
      contentContainerStyle={{ paddingBottom: 32 }}
      ListHeaderComponent={<ImportarExportar />}
      sections={[
        { titulo: `Países (${paises.length})`, data: paises },
        ...(territorios.length ? [{ titulo: `Territórios e regiões (${territorios.length})`, data: territorios, nota: true }] : []),
        { titulo: `Estados do Brasil (${estados.length})`, data: estados },
        { titulo: `Cidades (${listaCidades.length})`, data: listaCidades },
        { titulo: `Lugares das coleções (${listaLugares.length})`, data: listaLugares },
      ]}
      keyExtractor={(i) => i.chave}
      renderSectionHeader={({ section }) => <Text style={[estilo.titulo, { marginTop: 12, backgroundColor: COR.fundo }]}>{section.titulo}</Text>}
      renderSectionFooter={({ section }) =>
        'nota' in section ? (
          <Text style={[estilo.textoPequeno, { marginTop: 6 }]}>Não são países da lista de 195, por isso não entram na conta do relatório.</Text>
        ) : section.data.length ? null : <Text style={estilo.textoPequeno}>Nada aqui ainda. Use o Mapa ou a aba Lugares.</Text>
      }
      renderItem={({ item }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#DDD' }}>
          <Text style={[estilo.texto, { flex: 1, marginRight: 8 }]}>{item.titulo}</Text>
          <Botao texto="🗑 Remover" onPress={item.remover} cor={COR.perigo} dica={`Remover ${item.titulo}`} />
        </View>
      )}
    />
  );
}
