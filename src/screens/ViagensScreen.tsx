import { FlatList, Pressable, Text, View } from 'react-native';
import { COR, estilo } from '../estilo';
import { confirmarRemocao, nomeDoPais } from '../paises';
import { useVisitados } from '../VisitadosContext';

export default function ViagensScreen() {
  const { visitados, alternar } = useVisitados();
  const lista = [...visitados].sort((a, b) => nomeDoPais(a).localeCompare(nomeDoPais(b), 'pt'));

  return (
    <View style={estilo.tela}>
      <Text style={estilo.titulo}>Você marcou {lista.length} {lista.length === 1 ? 'lugar' : 'lugares'}</Text>
      <FlatList
        data={lista}
        keyExtractor={(iso) => iso}
        ListEmptyComponent={<Text style={estilo.texto}>Nenhum país marcado ainda. Vá até o Mapa e toque nos países que você já visitou.</Text>}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#DDD' }}>
            <Text style={[estilo.texto, { flex: 1 }]}>{nomeDoPais(item)}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remover ${nomeDoPais(item)}`}
              style={[estilo.botao, { backgroundColor: COR.perigo }]}
              onPress={() => confirmarRemocao(item, () => alternar(item))}
            >
              <Text style={estilo.textoBotao}>🗑 Remover</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}
