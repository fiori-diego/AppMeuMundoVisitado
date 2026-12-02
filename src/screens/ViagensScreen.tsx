import { useState } from 'react';
import { Image, SectionList, Text, View } from 'react-native';
import { lugarPorChave } from '../colecoes';
import { Botao } from '../componentes';
import UFS from '../data/ufs.json';
import { COR } from '../estilo';
import { useEstilo } from '../fonte';
import { confirmar, confirmarRemocao, nomeDoPais, PAISES } from '../paises';
import { separarBase } from '../stats';
import { useVisitados } from '../VisitadosContext';
import ImportarExportar from './ImportarExportar';
import LembrancaModal from './LembrancaModal';
import LinhaDoTempo from './LinhaDoTempo';

interface Item {
  chave: string;
  titulo: string;
  alvo: string; // para a lembrança: "pais:BRA", "cidade:<id>", "lugar:<chave>"
  remover: () => void;
}

export default function ViagensScreen() {
  const estilo = useEstilo();
  const { visitados, cidades, ufs, lugares, lembrancas, alternar, alternarUF, removerCidade, desmarcarLugar } = useVisitados();
  const [modo, setModo] = useState<'lista' | 'tempo'>('lista');
  const [editando, setEditando] = useState<{ alvo: string; titulo: string } | null>(null);
  const porNome = (a: Item, b: Item) => a.titulo.localeCompare(b.titulo, 'pt');

  const itemPais = (iso: string): Item => ({
    chave: iso,
    titulo: nomeDoPais(iso),
    alvo: `pais:${iso}`,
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
      return { chave: `UF-${sigla}`, titulo: nome, alvo: `estado:${sigla}`, remover: () => confirmar('Desmarcar estado', `Você quer tirar ${nome} da sua lista?`, () => alternarUF(sigla)) };
    })
    .sort(porNome);
  const listaCidades: Item[] = cidades
    .map((c) => {
      const titulo = `${c.nome}${c.uf ? ` (${c.uf})` : ''} – ${nomeDoPais(c.paisIso)}${c.ano ? `, ${c.ano}` : ''}`;
      return {
        chave: c.id,
        titulo,
        alvo: `cidade:${c.id}`,
        remover: () => confirmar('Tirar cidade', `Você quer tirar ${c.nome} da sua lista?`, () => removerCidade(c.id)),
      };
    })
    .sort(porNome);

  const listaLugares: Item[] = lugares
    .map((chave) => {
      const l = lugarPorChave(chave);
      const titulo = l ? `${l.colecao.icone} ${l.item.nome}` : chave;
      return { chave, titulo, alvo: `lugar:${chave}`, remover: () => confirmar('Desmarcar lugar', `Você quer tirar ${l?.item.nome ?? chave} da sua lista?`, () => desmarcarLugar(chave)) };
    })
    .sort(porNome);

  const alternador = (
    <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12 }}>
      <View style={{ flex: 1 }}>
        <Botao texto="📋 Lista" onPress={() => setModo('lista')} cor={modo === 'lista' ? COR.principal : '#777'} />
      </View>
      <View style={{ flex: 1 }}>
        <Botao texto="🕰️ Linha do tempo" onPress={() => setModo('tempo')} cor={modo === 'tempo' ? COR.principal : '#777'} />
      </View>
    </View>
  );
  if (modo === 'tempo') {
    return (
      <View style={{ flex: 1 }}>
        {alternador}
        <LinhaDoTempo />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
    {alternador}
    <LembrancaModal alvo={editando?.alvo ?? null} titulo={editando?.titulo ?? ''} onFechar={() => setEditando(null)} />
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
      renderItem={({ item }) => {
        const l = lembrancas[item.alvo];
        const comLembranca = !item.alvo.startsWith('estado:'); // estados não têm lembrança
        return (
          <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: '#DDD' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {l?.foto && <Image source={{ uri: l.foto }} style={{ width: 56, height: 56, borderRadius: 6 }} accessibilityLabel={`Foto de ${item.titulo}`} />}
              <View style={{ flex: 1 }}>
                <Text style={estilo.texto}>{item.titulo}{l?.ano ? ` – ${l.ano}` : ''}</Text>
                {l?.texto && <Text style={[estilo.textoPequeno, { fontStyle: 'italic' }]}>"{l.texto}"</Text>}
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              {comLembranca && (
                <View style={{ flex: 1 }}>
                  <Botao texto={l ? '📷 Ver lembrança' : '📷 Lembrança'} onPress={() => setEditando({ alvo: item.alvo, titulo: item.titulo })} cor={COR.visitado} dica={`Lembrança de ${item.titulo}`} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Botao texto="🗑 Remover" onPress={item.remover} cor={COR.perigo} dica={`Remover ${item.titulo}`} />
              </View>
            </View>
          </View>
        );
      }}
    />
    </View>
  );
}
