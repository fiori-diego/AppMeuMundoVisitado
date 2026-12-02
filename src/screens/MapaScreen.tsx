import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { estilo } from '../estilo';
import { MAPA_HTML } from '../mapaHtml';
import { confirmarRemocao, nomeDoPais } from '../paises';
import { useVisitados } from '../VisitadosContext';

// Os tipos do react-native-webview 14 usam P = undefined, o que zera as props no React 19.
// Fixar o parâmetro genérico resolve sem mudar nada em tempo de execução.
const Mapa = WebView<object>;

export default function MapaScreen() {
  const { visitados, alternar } = useVisitados();
  const web = useRef<WebView<object>>(null);
  const [pronto, setPronto] = useState(false);
  const [aviso, setAviso] = useState('Toque em um país para marcar que você já esteve lá.');

  // Sempre que a lista muda, pinta os países no mapa.
  useEffect(() => {
    if (pronto) web.current?.injectJavaScript(`window.pintar(${JSON.stringify(visitados)}); true;`);
  }, [visitados, pronto]);

  function aoReceber(e: WebViewMessageEvent) {
    const msg = JSON.parse(e.nativeEvent.data);
    if (msg.tipo === 'pronto') setPronto(true);
    if (msg.tipo !== 'toque') return;
    const nome = nomeDoPais(msg.iso);
    if (visitados.includes(msg.iso)) {
      confirmarRemocao(msg.iso, () => {
        alternar(msg.iso);
        setAviso(`${nome} foi desmarcado.`);
      });
    } else {
      alternar(msg.iso);
      setAviso(`${nome} foi marcado como visitado.`);
    }
  }

  return (
    <View style={{ flex: 1 }}>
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
