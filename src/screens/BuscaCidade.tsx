import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, View } from 'react-native';
import { Botao } from '../componentes';
import { COR, estilo } from '../estilo';
import { buscarLugares, Lugar } from '../nominatim';
import { nomeDoPais, PAISES } from '../paises';
import { useVisitados } from '../VisitadosContext';

/** RF03: busca de cidade pelo nome na Nominatim (só quando a pessoa toca em "Buscar"). */
export default function BuscaCidade() {
  const { adicionarCidades } = useVisitados();
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState<Lugar[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState('');

  async function buscar() {
    if (texto.trim().length < 2) return setMensagem('Escreva o nome da cidade.');
    setOcupado(true);
    setMensagem('');
    try {
      const lugares = await buscarLugares(texto.trim(), PAISES);
      setResultados(lugares);
      if (!lugares.length) setMensagem('Não encontrei essa cidade. Confira o nome e tente de novo.');
    } catch {
      setMensagem('Não foi possível buscar agora. Verifique a internet e tente de novo.');
    } finally {
      setOcupado(false);
    }
  }

  function escolher(l: Lugar) {
    adicionarCidades([l.cidade]);
    setResultados([]);
    setTexto('');
    setMensagem(`${l.cidade.nome} foi adicionada. ${nomeDoPais(l.cidade.paisIso)} ficou marcado como visitado.`);
  }

  return (
    <ScrollView style={estilo.tela} contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <Text style={estilo.texto}>Escreva o nome da cidade e toque em Buscar.</Text>
      <TextInput
        value={texto}
        onChangeText={setTexto}
        onSubmitEditing={buscar}
        placeholder="Ex.: Araras"
        returnKeyType="search"
        accessibilityLabel="Nome da cidade"
        style={{ fontSize: 20, minHeight: 52, borderWidth: 2, borderColor: COR.principal, borderRadius: 8, paddingHorizontal: 12, marginVertical: 12 }}
      />
      <Botao texto="🔍 Buscar" onPress={buscar} desabilitado={ocupado} />
      {ocupado && <ActivityIndicator size="large" color={COR.principal} style={{ marginTop: 16 }} />}
      {!!mensagem && <Text style={[estilo.texto, { marginTop: 16 }]}>{mensagem}</Text>}

      {resultados.map((l, i) => (
        <View key={i} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: '#DDD' }}>
          <Text style={estilo.texto}>{l.descricao}</Text>
          <View style={{ marginTop: 6 }}>
            <Botao texto="➕ É esta, adicionar" onPress={() => escolher(l)} cor={COR.visitado} dica={`Adicionar ${l.descricao}`} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
