import { Pressable, Text, View } from 'react-native';
import { COR } from './estilo';
import { useEstilo } from './fonte';

/** Botão grande (>= 48 dp) com texto. */
export function Botao(props: { texto: string; onPress: () => void; cor?: string; desabilitado?: boolean; dica?: string }) {
  const estilo = useEstilo();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.dica ?? props.texto}
      disabled={props.desabilitado}
      onPress={props.onPress}
      style={({ pressed }) => [
        estilo.botao,
        { backgroundColor: props.desabilitado ? '#999' : (props.cor ?? COR.principal), opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={estilo.textoBotao}>{props.texto}</Text>
    </Pressable>
  );
}

/** Barra horizontal de um gráfico de barras: rótulo, valor e barra proporcional. */
export function Barra({ rotulo, percentual, valor }: { rotulo: string; percentual: number; valor: string }) {
  const estilo = useEstilo();
  return (
    <View style={{ marginBottom: 14 }} accessible accessibilityLabel={`${rotulo}: ${valor}`}>
      <Text style={estilo.texto}>
        {rotulo}: <Text style={{ fontWeight: 'bold' }}>{valor}</Text>
      </Text>
      <View style={{ height: 20, backgroundColor: '#E5E5E5', borderRadius: 10, marginTop: 4 }}>
        <View style={{ height: 20, width: `${Math.min(percentual, 100)}%`, backgroundColor: COR.visitado, borderRadius: 10 }} />
      </View>
    </View>
  );
}
