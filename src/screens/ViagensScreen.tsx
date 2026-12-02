import { SectionList, Text, View } from 'react-native';
import { Botao } from '../componentes';
import { COR, estilo } from '../estilo';
import { confirmar, confirmarRemocao, nomeDoPais } from '../paises';
import { useVisitados } from '../VisitadosContext';

interface Item {
  chave: string;
  titulo: string;
  remover: () => void;
}

export default function ViagensScreen() {
  const { visitados, cidades, alternar, removerCidade } = useVisitados();
  const porNome = (a: Item, b: Item) => a.titulo.localeCompare(b.titulo, 'pt');

  const paises: Item[] = visitados
    .map((iso) => ({
      chave: iso,
      titulo: nomeDoPais(iso),
      remover: () => confirmarRemocao(iso, cidades.filter((c) => c.paisIso === iso).length, () => alternar(iso)),
    }))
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

  return (
    <SectionList
      style={estilo.tela}
      contentContainerStyle={{ paddingBottom: 32 }}
      sections={[
        { titulo: `Países (${paises.length})`, data: paises },
        { titulo: `Cidades (${listaCidades.length})`, data: listaCidades },
      ]}
      keyExtractor={(i) => i.chave}
      renderSectionHeader={({ section }) => <Text style={[estilo.titulo, { marginTop: 12, backgroundColor: COR.fundo }]}>{section.titulo}</Text>}
      renderSectionFooter={({ section }) =>
        section.data.length ? null : <Text style={estilo.textoPequeno}>Nada aqui ainda. Use o Mapa ou a aba Adicionar.</Text>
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
