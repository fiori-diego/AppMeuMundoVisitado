// Testes de COMPONENTE da tela do mapa (Bronze e Ouro).
// O Jest não tem navegador, então a WebView vira um <View> falso: o teste faz o papel da página
// (manda as mensagens 'pronto', 'toque', 'toqueUF') e confere o que o app injeta de volta (ADR 0002).
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import MapaScreen from '../../screens/MapaScreen';
import { VisitadosProvider } from '../../VisitadosContext';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
// Guarda tudo o que o app manda para a "página".
const injetados: string[] = [];
jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');
  const WebView = React.forwardRef((props: object, ref: unknown) => {
    React.useImperativeHandle(ref, () => ({ injectJavaScript: (js: string) => injetados.push(js) }));
    return React.createElement(View, { ...props, testID: 'mapa' });
  });
  return { __esModule: true, default: WebView };
});

/** Simula a página do Leaflet mandando uma mensagem para o app. */
const pagina = (msg: object) => fireEvent(screen.getByTestId('mapa'), 'message', { nativeEvent: { data: JSON.stringify(msg) } });
const ultimoPintar = () => injetados.filter((js) => js.startsWith('window.pintar')).at(-1) ?? '';

async function abrirMapa() {
  await render(
    <VisitadosProvider>
      <MapaScreen />
    </VisitadosProvider>,
  );
  await pagina({ tipo: 'pronto' });
}

beforeEach(async () => {
  injetados.length = 0;
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe('Bronze – mapa de países', () => {
  it('quando a página fica pronta, o app pinta o mapa (ainda vazio)', async () => {
    await abrirMapa();
    expect(ultimoPintar()).toContain('window.pintar([]');
  });

  it('tocar num país marca, avisa, repinta e salva no aparelho', async () => {
    await abrirMapa();
    await pagina({ tipo: 'toque', iso: 'BRA' });
    expect(screen.getByText('Brasil foi marcado como visitado.')).toBeTruthy();
    expect(ultimoPintar()).toContain('window.pintar(["BRA"]');
    await waitFor(async () => expect(await AsyncStorage.getItem('@meumundo/visitados')).toBe('["BRA"]'));
  });

  it('tocar de novo pede confirmação antes de desmarcar', async () => {
    const alerta = jest.spyOn(Alert, 'alert');
    await abrirMapa();
    await pagina({ tipo: 'toque', iso: 'PRT' });
    await pagina({ tipo: 'toque', iso: 'PRT' });
    expect(alerta).toHaveBeenCalledWith('Desmarcar país', expect.stringContaining('Portugal'), expect.any(Array));
    // A pessoa toca em "Sim, tirar":
    const botoes = alerta.mock.calls[0][2] as { text: string; onPress?: () => void }[];
    await waitFor(() => botoes.find((b) => b.text === 'Sim, tirar')!.onPress!());
    expect(await screen.findByText('Portugal foi desmarcado.')).toBeTruthy();
  });

  it('o que foi salvo volta quando o app abre de novo', async () => {
    await AsyncStorage.setItem('@meumundo/visitados', '["ITA","EGY"]');
    await abrirMapa();
    await waitFor(() => expect(ultimoPintar()).toContain('window.pintar(["ITA","EGY"]'));
  });
});

describe('Ouro – estados do Brasil por toque', () => {
  it('o botão Estados troca a camada da página e o toque numa UF marca o estado', async () => {
    await abrirMapa();
    await fireEvent.press(screen.getByLabelText('Marcar estados do Brasil'));
    expect(injetados).toContain("window.modo('uf'); true;");
    await pagina({ tipo: 'toqueUF', sigla: 'SP' });
    expect(screen.getByText('São Paulo foi marcado como visitado.')).toBeTruthy();
    await waitFor(async () => expect(await AsyncStorage.getItem('@meumundo/ufs')).toBe('["SP"]'));
  });
});
