import { useEffect, useState } from 'react';
import { Alert, Image, Modal, ScrollView, Text, TextInput, View } from 'react-native';
import { Botao } from '../componentes';
import { COR } from '../estilo';
import { useEstilo } from '../fonte';
import { escolherFoto } from '../fotos';
import { confirmar } from '../paises';
import { useVisitados } from '../VisitadosContext';

/** Janela para guardar uma lembrança (foto, frase e ano) de um país, cidade ou lugar. */
export default function LembrancaModal({ alvo, titulo, onFechar }: { alvo: string | null; titulo: string; onFechar: () => void }) {
  const estilo = useEstilo();
  const { lembrancas, salvarLembranca, apagarLembranca } = useVisitados();
  const atual = alvo ? lembrancas[alvo] : undefined;
  const [foto, setFoto] = useState<string | undefined>();
  const [texto, setTexto] = useState('');
  const [ano, setAno] = useState('');

  useEffect(() => {
    setFoto(atual?.foto);
    setTexto(atual?.texto ?? '');
    setAno(atual?.ano ? String(atual.ano) : '');
  }, [alvo]);

  async function trocarFoto() {
    try {
      const nova = await escolherFoto();
      if (nova) setFoto(nova);
    } catch {
      Alert.alert('Não foi possível abrir as fotos', 'Verifique se o app pode acessar a galeria.');
    }
  }

  function salvar() {
    const n = ano.trim() ? Number(ano) : undefined;
    if (n !== undefined && (!Number.isInteger(n) || n < 1900 || n > new Date().getFullYear())) {
      return Alert.alert('Ano inválido', 'Escreva o ano com 4 números, por exemplo 1975.');
    }
    salvarLembranca({ alvo: alvo!, foto, texto: texto.trim() || undefined, ano: n });
    onFechar();
  }

  return (
    <Modal visible={!!alvo} animationType="slide" onRequestClose={onFechar}>
      <ScrollView style={estilo.tela} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={estilo.titulo}>📷 Lembrança de {titulo}</Text>
        {foto ? (
          <Image source={{ uri: foto }} style={{ width: '100%', height: 240, borderRadius: 8 }} resizeMode="cover" accessibilityLabel={`Foto de ${titulo}`} />
        ) : (
          <Text style={estilo.textoPequeno}>Ainda sem foto.</Text>
        )}
        <View style={{ marginTop: 8 }}>
          <Botao texto={foto ? '🖼️ Trocar foto' : '🖼️ Escolher foto'} onPress={trocarFoto} />
        </View>

        <Text style={[estilo.texto, { marginTop: 16 }]}>Uma frase sobre essa viagem</Text>
        <TextInput value={texto} onChangeText={setTexto} placeholder="Ex.: Lua de mel com a Maria" multiline accessibilityLabel="Frase da lembrança" style={[estilo.campo, { marginTop: 8, minHeight: 90, textAlignVertical: 'top', paddingTop: 10 }]} />

        <Text style={[estilo.texto, { marginTop: 16 }]}>Ano da viagem</Text>
        <TextInput value={ano} onChangeText={setAno} placeholder="Ex.: 1975" keyboardType="number-pad" maxLength={4} accessibilityLabel="Ano da viagem" style={[estilo.campo, { marginTop: 8 }]} />

        <View style={{ gap: 10, marginTop: 24 }}>
          <Botao texto="✅ Salvar" onPress={salvar} cor={COR.visitado} />
          {atual && (
            <Botao
              texto="🗑 Apagar lembrança"
              cor={COR.perigo}
              onPress={() => confirmar('Apagar lembrança', `Você quer apagar a lembrança de ${titulo}? A foto guardada no app também será apagada.`, () => { apagarLembranca(alvo!); onFechar(); })}
            />
          )}
          <Botao texto="Fechar sem salvar" onPress={onFechar} cor="#777" />
        </View>
      </ScrollView>
    </Modal>
  );
}
