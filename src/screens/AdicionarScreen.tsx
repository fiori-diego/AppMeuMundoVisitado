import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { Botao } from '../componentes';
import { descreverErros, interpretarCsv } from '../csv';
import UFS from '../data/ufs.json';
import { COR, estilo } from '../estilo';
import { buscarLugares, Lugar } from '../nominatim';
import { nomeDoPais, PAISES } from '../paises';
import { Cidade, ErroLinha } from '../types';
import { useVisitados } from '../VisitadosContext';

export default function AdicionarScreen() {
  const { adicionarCidades, adicionarPaises, adicionarUFs } = useVisitados();
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState<Lugar[]>([]);
  const [ocupado, setOcupado] = useState('');
  const [mensagem, setMensagem] = useState('');

  // RF03: busca só quando a pessoa toca em "Buscar" (regra da Nominatim).
  async function buscar() {
    if (texto.trim().length < 2) return setMensagem('Escreva o nome da cidade.');
    setOcupado('Procurando...');
    setMensagem('');
    try {
      const lugares = await buscarLugares(texto.trim(), PAISES);
      setResultados(lugares);
      if (!lugares.length) setMensagem('Não encontrei essa cidade. Confira o nome e tente de novo.');
    } catch {
      setMensagem('Não foi possível buscar agora. Verifique a internet e tente de novo.');
    } finally {
      setOcupado('');
    }
  }

  function escolher(l: Lugar) {
    adicionarCidades([l.cidade]);
    setResultados([]);
    setTexto('');
    setMensagem(`${l.cidade.nome} foi adicionada. ${nomeDoPais(l.cidade.paisIso)} ficou marcado como visitado.`);
  }

  // RF04: importar CSV.
  async function importar() {
    const escolha = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/comma-separated-values', 'text/plain', '*/*'] });
    if (escolha.canceled) return;
    setMensagem('');
    setOcupado('Lendo o arquivo...');
    try {
      const conteudo = await new File(escolha.assets[0].uri).text();
      const r = interpretarCsv(conteudo, PAISES, UFS);
      const erros: ErroLinha[] = [...r.erros];
      const cidades: Omit<Cidade, 'id'>[] = [];
      for (const c of r.cidades) {
        if (c.lat !== undefined && c.lon !== undefined) {
          cidades.push({ nome: c.nome, paisIso: c.paisIso, uf: c.uf, ano: c.ano, lat: c.lat, lon: c.lon });
          continue;
        }
        // Sem coordenadas: pergunta à Nominatim (1 por segundo).
        setOcupado(`Procurando ${c.nome} no mapa...`);
        const iso2 = PAISES.find((p) => p.iso === c.paisIso)?.iso2 ?? undefined;
        try {
          const [achou] = await buscarLugares(c.uf ? `${c.nome}, ${c.uf}` : c.nome, PAISES, iso2, 1);
          if (achou) cidades.push({ ...achou.cidade, nome: c.nome, uf: c.uf ?? achou.cidade.uf, ano: c.ano });
          else erros.push({ linha: c.linha, motivo: `cidade não encontrada (${c.nome})` });
        } catch {
          erros.push({ linha: c.linha, motivo: `sem internet para localizar ${c.nome}` });
        }
      }
      adicionarPaises(r.paises);
      adicionarUFs(r.ufs);
      adicionarCidades(cidades);
      erros.sort((a, b) => a.linha - b.linha);
      const estados = r.ufs.length ? `, ${r.ufs.length} estado(s)` : '';
      const resumo = `Importados: ${r.paises.length} país(es)${estados} e ${cidades.length} cidade(s).`;
      setMensagem([resumo, descreverErros(erros)].filter(Boolean).join('\n\n'));
      Alert.alert('Importação concluída', resumo + (erros.length ? `\n${erros.length} linha(s) com problema: veja na tela.` : ''));
    } catch {
      setMensagem('Não consegui ler esse arquivo. Ele precisa ser um CSV no formato do modelo.');
    } finally {
      setOcupado('');
    }
  }

  return (
    <ScrollView style={estilo.tela} contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <Text style={estilo.titulo}>Adicionar cidade</Text>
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
      <Botao texto="🔍 Buscar" onPress={buscar} desabilitado={!!ocupado} />

      {resultados.map((l, i) => (
        <View key={i} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: '#DDD' }}>
          <Text style={estilo.texto}>{l.descricao}</Text>
          <View style={{ marginTop: 6 }}>
            <Botao texto="➕ É esta, adicionar" onPress={() => escolher(l)} cor={COR.visitado} dica={`Adicionar ${l.descricao}`} />
          </View>
        </View>
      ))}

      <Text style={[estilo.titulo, { marginTop: 28 }]}>Importar arquivo</Text>
      <Text style={estilo.texto}>Escolha um arquivo CSV com seus países e cidades.</Text>
      <View style={{ marginTop: 12 }}>
        <Botao texto="📂 Escolher arquivo CSV" onPress={importar} desabilitado={!!ocupado} />
      </View>

      {!!ocupado && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
          <ActivityIndicator size="large" color={COR.principal} />
          <Text style={[estilo.texto, { marginLeft: 12 }]}>{ocupado}</Text>
        </View>
      )}
      {!!mensagem && <Text style={[estilo.texto, { marginTop: 16 }]}>{mensagem}</Text>}
    </ScrollView>
  );
}
