import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { lugarPorChave } from '../colecoes';
import { Botao } from '../componentes';
import UFS from '../data/ufs.json';
import { COR } from '../estilo';
import { useEstilo } from '../fonte';
import { MAPA_HTML } from '../mapaHtml';
import { confirmar, confirmarRemocao, nomeDoPais } from '../paises';
import { ufsVisitadas } from '../stats';
import { useVisitados } from '../VisitadosContext';

// Os tipos do react-native-webview 14 usam P = undefined, o que zera as props no React 19.
// Fixar o parâmetro genérico resolve sem mudar nada em tempo de execução.
const Mapa = WebView<object>;
const nomeDaUF = (sigla: string) => UFS.find((u) => u.sigla === sigla)?.nome ?? sigla;

export default function MapaScreen() {
  const estilo = useEstilo();
  const { visitados, cidades, ufs, lugares, alternar, alternarUF } = useVisitados();
  const web = useRef<WebView<object>>(null);
  const [pronto, setPronto] = useState(false);
  const [modo, setModo] = useState<'pais' | 'uf'>('pais');
  const [aviso, setAviso] = useState('Toque em um país para marcar que você já esteve lá.');
  const ufsContadas = ufsVisitadas(cidades, ufs);

  // Sempre que as listas mudam, pinta países e estados e põe os marcadores das cidades e dos lugares (cor e emoji de cada coleção).
  useEffect(() => {
    if (!pronto) return;
    const pontos = cidades.map((c) => ({ nome: c.nome, lat: c.lat, lon: c.lon }));
    const pontosLugares = lugares.flatMap((ch) => {
      const l = lugarPorChave(ch);
      return l ? [{ nome: l.item.nome, lat: l.item.lat, lon: l.item.lon, colecao: l.colecao.id }] : [];
    });
    const js = `window.pintar(${JSON.stringify(visitados)}, ${JSON.stringify(pontos)}, ${JSON.stringify(ufsContadas)}, ${JSON.stringify(pontosLugares)}); true;`;
    web.current?.injectJavaScript(js);
  }, [visitados, cidades, ufs, lugares, pronto]);

  function trocarModo(m: 'pais' | 'uf') {
    setModo(m);
    web.current?.injectJavaScript(`window.modo('${m}'); true;`);
    setAviso(m === 'uf' ? 'Toque nos estados do Brasil que você já visitou.' : 'Toque em um país para marcar que você já esteve lá.');
  }

  function aoReceber(e: WebViewMessageEvent) {
    const msg = JSON.parse(e.nativeEvent.data);
    if (msg.tipo === 'pronto') setPronto(true);
    if (msg.tipo === 'toqueUF') return tocarUF(msg.sigla);
    if (msg.tipo !== 'toque') return;
    const nome = nomeDoPais(msg.iso);
    if (visitados.includes(msg.iso)) {
      confirmarRemocao(msg.iso, cidades.filter((c) => c.paisIso === msg.iso).length, () => {
        alternar(msg.iso);
        setAviso(`${nome} foi desmarcado.`);
      });
    } else {
      alternar(msg.iso);
      setAviso(`${nome} foi marcado como visitado.`);
    }
  }

  function tocarUF(sigla: string) {
    const nome = nomeDaUF(sigla);
    if (!ufsContadas.includes(sigla)) {
      alternarUF(sigla);
      return setAviso(`${nome} foi marcado como visitado.`);
    }
    const n = cidades.filter((c) => c.paisIso === 'BRA' && c.uf === sigla).length;
    const extra = n ? ` As ${n} cidade(s) desse estado também sairão da lista.` : '';
    confirmar('Desmarcar estado', `Você quer tirar ${nome} da sua lista?${extra}`, () => {
      alternarUF(sigla);
      setAviso(`${nome} foi desmarcado.`);
    });
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Botao texto="🌍 Países" onPress={() => trocarModo('pais')} cor={modo === 'pais' ? COR.principal : '#777'} />
        </View>
        <View style={{ flex: 1 }}>
          <Botao texto="🇧🇷 Estados" onPress={() => trocarModo('uf')} cor={modo === 'uf' ? COR.principal : '#777'} dica="Marcar estados do Brasil" />
        </View>
      </View>
      <Text style={[estilo.texto, { padding: 12 }]}>{aviso}</Text>
      <Mapa
        ref={web}
        originWhitelist={['*']}
        source={{ html: MAPA_HTML }}
        onMessage={aoReceber}
        applicationNameForUserAgent="MeuMundoVisitado/1.0 (atividade academica FHO)"
        style={{ flex: 1 }}
      />
    </View>
  );
}
