import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';
import { lugarPorChave, COLECOES } from '../colecoes';
import { Botao } from '../componentes';
import { descreverErros, gerarCsv, interpretarCsv } from '../csv';
import UFS from '../data/ufs.json';
import { COR } from '../estilo';
import { useEstilo } from '../fonte';
import { exportarCsv } from '../exportar';
import { buscarLugares } from '../nominatim';
import { PAISES } from '../paises';
import { chaveLugar } from '../stats';
import { Cidade, ErroLinha } from '../types';
import { useVisitados } from '../VisitadosContext';

const CHAVES_VALIDAS = new Set(COLECOES.flatMap((c) => c.itens.map((i) => chaveLugar(c.id, i.id))));

/** RF04 (importar CSV) e exportar CSV, no topo de "Minhas viagens". */
export default function ImportarExportar() {
  const estilo = useEstilo();
  const v = useVisitados();
  const [ocupado, setOcupado] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function importar() {
    const escolha = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/comma-separated-values', 'text/plain', '*/*'] });
    if (escolha.canceled) return;
    setMensagem('');
    setOcupado('Lendo o arquivo...');
    try {
      const conteudo = await new File(escolha.assets[0].uri).text();
      const r = interpretarCsv(conteudo, PAISES, UFS, CHAVES_VALIDAS);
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
      v.adicionarPaises(r.paises);
      v.adicionarUFs(r.ufs);
      v.adicionarLugares(r.lugares);
      v.adicionarCidades(cidades);
      erros.sort((a, b) => a.linha - b.linha);
      const extras = [r.ufs.length && `${r.ufs.length} estado(s)`, r.lugares.length && `${r.lugares.length} lugar(es) de coleções`].filter(Boolean);
      const resumo = `Importados: ${r.paises.length} linha(s) de país, ${cidades.length} cidade(s)${extras.length ? ', ' + extras.join(', ') : ''}.`;
      setMensagem([resumo, descreverErros(erros)].filter(Boolean).join('\n\n'));
      Alert.alert('Importação concluída', resumo + (erros.length ? `\n${erros.length} linha(s) com problema: veja na tela.` : ''));
    } catch {
      setMensagem('Não consegui ler esse arquivo. Ele precisa ser um CSV no formato do modelo.');
    } finally {
      setOcupado('');
    }
  }

  async function exportar() {
    const lugares = v.lugares.map((chave) => ({ chave, paisIso: lugarPorChave(chave)?.item.paises[0] ?? 'BRA' }));
    try {
      await exportarCsv(gerarCsv(v.visitados, v.ufs, v.cidades, lugares));
    } catch {
      Alert.alert('Não foi possível exportar', 'Tente de novo daqui a pouco.');
    }
  }

  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={estilo.texto}>Traga ou guarde suas viagens em um arquivo CSV.</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <View style={{ flex: 1 }}>
          <Botao texto="📂 Importar" onPress={importar} desabilitado={!!ocupado} dica="Importar arquivo CSV" />
        </View>
        <View style={{ flex: 1 }}>
          <Botao texto="📤 Exportar" onPress={exportar} desabilitado={!!ocupado || !v.visitados.length} dica="Exportar minhas viagens em CSV" />
        </View>
      </View>
      {!!ocupado && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
          <ActivityIndicator size="large" color={COR.principal} />
          <Text style={[estilo.texto, { marginLeft: 12 }]}>{ocupado}</Text>
        </View>
      )}
      {!!mensagem && <Text style={[estilo.texto, { marginTop: 12 }]}>{mensagem}</Text>}
    </View>
  );
}
