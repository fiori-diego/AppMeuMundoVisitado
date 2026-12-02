import { Alert, SectionList, Text, View } from 'react-native';
import { Botao } from '../componentes';
import { gerarCsv } from '../csv';
import UFS from '../data/ufs.json';
import { COR, estilo } from '../estilo';
import { exportarCsv } from '../exportar';
import { confirmar, confirmarRemocao, nomeDoPais } from '../paises';
import { useVisitados } from '../VisitadosContext';

interface Item {
  chave: string;
  titulo: string;
  remover: () => void;
}

export default function ViagensScreen() {
  const { visitados, cidades, ufs, alternar, alternarUF, removerCidade } = useVisitados();
  const porNome = (a: Item, b: Item) => a.titulo.localeCompare(b.titulo, 'pt');

  const paises: Item[] = visitados
    .map((iso) => ({
      chave: iso,
      titulo: nomeDoPais(iso),
      remover: () => confirmarRemocao(iso, cidades.filter((c) => c.paisIso === iso).length, () => alternar(iso)),
    }))
    .sort(porNome);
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

  async function exportar() {
    try {
      await exportarCsv(gerarCsv(visitados, ufs, cidades));
    } catch {
      Alert.alert('Não foi possível exportar', 'Tente de novo daqui a pouco.');
    }
  }

  return (
    <SectionList
      style={estilo.tela}
      contentContainerStyle={{ paddingBottom: 32 }}
      ListHeaderComponent={
        <View style={{ marginBottom: 8 }}>
          <Text style={estilo.texto}>Guarde uma cópia ou envie suas viagens em um arquivo CSV.</Text>
          <View style={{ marginTop: 8 }}>
            <Botao texto="📤 Exportar CSV" onPress={exportar} desabilitado={!visitados.length} dica="Exportar minhas viagens em CSV" />
          </View>
        </View>
      }
      sections={[
        { titulo: `Países (${paises.length})`, data: paises },
        { titulo: `Estados do Brasil (${estados.length})`, data: estados },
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
