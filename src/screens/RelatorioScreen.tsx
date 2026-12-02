import { ScrollView, Text, View } from 'react-native';
import { COR, estilo } from '../estilo';
import { PAISES } from '../paises';
import { formatarPercentual, resumoMundo, resumoPorContinente } from '../stats';
import { useVisitados } from '../VisitadosContext';

export default function RelatorioScreen() {
  const { visitados } = useVisitados();
  const mundo = resumoMundo(PAISES, visitados);
  const continentes = resumoPorContinente(PAISES, visitados);

  return (
    <ScrollView style={estilo.tela} contentContainerStyle={{ paddingBottom: 32 }}>
      <Text style={estilo.titulo}>Quanto do mundo você conhece</Text>
      <Text style={[estilo.texto, { fontSize: 22 }]}>
        Você conhece {mundo.visitados} dos {mundo.base} países do mundo ({formatarPercentual(mundo.percentual)}).
      </Text>
      <Text style={[estilo.textoPequeno, { marginTop: 8 }]}>
        Base usada: {mundo.base} países (193 membros da ONU + Vaticano e Palestina). Territórios, como a Groenlândia, podem ser
        marcados no mapa, mas não entram nesta conta.
      </Text>

      <Text style={[estilo.titulo, { marginTop: 24 }]}>Por continente</Text>
      {continentes.map((c) => (
        <View key={c.continente} style={{ marginBottom: 16 }}>
          <Text style={estilo.texto}>
            {c.continente}: {c.visitados} de {c.base} ({formatarPercentual(c.percentual)})
          </Text>
          <View style={{ height: 16, backgroundColor: '#E5E5E5', borderRadius: 8, marginTop: 4 }}>
            <View style={{ height: 16, width: `${c.percentual}%`, backgroundColor: COR.visitado, borderRadius: 8 }} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
