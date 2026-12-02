import { Image, ScrollView, Text, View } from 'react-native';
import { lugarPorChave } from '../colecoes';
import { useEstilo } from '../fonte';
import { agruparPorDecada, entradasDaLinhaDoTempo } from '../linhaDoTempo';
import { nomeDoPais } from '../paises';
import { useVisitados } from '../VisitadosContext';

const nomeDoLugar = (chave: string) => {
  const l = lugarPorChave(chave);
  return l ? `${l.colecao.icone} ${l.item.nome}` : chave;
};

/** Viagens agrupadas por década, com fotos e frases das lembranças. */
export default function LinhaDoTempo() {
  const estilo = useEstilo();
  const { visitados, cidades, lugares, lembrancas } = useVisitados();
  const { decadas, semAno } = agruparPorDecada(entradasDaLinhaDoTempo(visitados, cidades, lugares, lembrancas, nomeDoPais, nomeDoLugar));

  return (
    <ScrollView style={estilo.tela} contentContainerStyle={{ paddingBottom: 32 }}>
      {!decadas.length && (
        <Text style={estilo.texto}>
          Sua linha do tempo ainda está vazia. Na Lista, toque em 📷 Lembrança e escreva o ano da viagem.
        </Text>
      )}
      {decadas.map((d) => (
        <View key={d.decada} style={{ marginBottom: 20 }}>
          <Text style={estilo.titulo}>
            🕰️ {d.rotulo}: {d.itens.length} {d.itens.length === 1 ? 'lembrança' : 'lembranças'}
          </Text>
          {d.itens.map((e) => (
            <View key={e.alvo} style={{ borderLeftWidth: 4, borderColor: '#E69138', paddingLeft: 12, marginBottom: 14 }}>
              <Text style={[estilo.texto, { fontWeight: 'bold' }]}>
                {e.ano} – {e.titulo}
              </Text>
              {e.texto && <Text style={[estilo.texto, { fontStyle: 'italic' }]}>"{e.texto}"</Text>}
              {e.foto && <Image source={{ uri: e.foto }} style={{ width: '100%', height: 180, borderRadius: 8, marginTop: 6 }} accessibilityLabel={`Foto de ${e.titulo}`} />}
            </View>
          ))}
        </View>
      ))}
      {semAno.length > 0 && (
        <Text style={estilo.textoPequeno}>
          {semAno.length} {semAno.length === 1 ? 'lugar ainda está' : 'lugares ainda estão'} sem ano. Para incluí-los aqui, toque em 📷
          Lembrança na Lista e escreva o ano.
        </Text>
      )}
    </ScrollView>
  );
}
