# Tutorial React Native: Meu Mundo Visitado (nível Bronze)

Atualizado em 3 de dezembro de 2026

## 1. O que você vai construir

Neste estudo de caso você constrói, do zero, o nível Bronze do app **Meu Mundo Visitado**: a pessoa toca nos países que já visitou e vê quanto do mundo conhece. O público são pessoas mais velhas, então a interface usa letras grandes, botões grandes e frases simples.

No fim, o app terá três telas:

| Tela | O que faz | Requisito |
| --- | --- | --- |
| Mapa | Mapa-múndi do OpenStreetMap com zoom e arraste. Tocar num país pinta de laranja; tocar de novo desmarca, com confirmação. | RF01, RF02 |
| Minhas viagens | Lista dos países marcados, com o botão Remover (sempre com confirmação). | RF06 |
| Relatório | "Você conhece 14 dos 195 países do mundo (7,2%)" e o percentual por continente. | Relatório |

As marcações ficam salvas no celular e continuam lá depois que o app é fechado (RF05).

**O que você aprende:**

- criar e rodar um projeto React Native com **Expo** e **TypeScript**;
- colocar um mapa web (Leaflet) dentro do app com **WebView** e fazer o app e a página conversarem;
- tratar dados geográficos (**GeoJSON**) com um script, sem abrir arquivos enormes no editor;
- guardar dados no aparelho com **AsyncStorage** e entender o papel do **cache**;
- organizar o estado do app com **Context**, navegar com **React Navigation** e escrever **funções puras testadas com Jest**.

**Pré-requisitos:** Node.js 20 ou mais novo, um editor (VS Code), noções de JavaScript e React (componentes, props, `useState`) e o app **Expo Go** instalado no celular, na mesma rede Wi-Fi do computador.

**Como usar este tutorial:** siga as seções na ordem e rode o app ao fim de cada passo. A ordem é proposital: **primeiro o mapa aparece na tela**, depois vêm o toque, a persistência, as outras telas e os cálculos. Ver algo funcionando cedo motiva e mostra onde cada peça se encaixa. O código completo está no repositório [AppMeuMundoVisitado](https://github.com/fiori-diego/AppMeuMundoVisitado), na tag `bronze` (`git checkout bronze`).

## 2. O Expo: por que usar e como criar o projeto

O Expo é um conjunto de ferramentas sobre o React Native que evita instalar Android Studio ou Xcode para começar. Você escreve TypeScript, o Expo empacota o código e o celular roda o app pelo **Expo Go**.

**Como o código chega ao celular:** o comando `npx expo start` liga o **Metro**, o empacotador do React Native. Ele junta todos os arquivos `.ts`, `.tsx` e `.json` num único arquivo JavaScript (o *bundle*) e o serve pela rede. O Expo Go lê o QR code, baixa o bundle e o executa. A cada arquivo salvo, o Metro manda só o que mudou e a tela recarrega sozinha (*Fast Refresh*).

**Três formas de rodar o mesmo código:**

| Forma | Quando usar | Limite |
| --- | --- | --- |
| Expo Go (QR code) | Aulas e desenvolvimento do dia a dia | Só roda bibliotecas nativas que já vêm dentro do Expo Go |
| Development build | Quando precisar de uma biblioteca nativa que o Expo Go não tem (ex.: login do Google) | Precisa gerar um app próprio uma vez (EAS Build ou Android Studio) |
| APK de distribuição | Instalar no celular de quem não usa Expo Go | Gerado com `npx eas-cli build -p android --profile preview` |

Tudo neste tutorial roda no **Expo Go**. Por isso escolhemos bibliotecas que já vêm nele: `react-native-webview` e `@react-native-async-storage/async-storage`.

**Versão do SDK.** Cada versão do Expo (o *SDK*, aqui o 58) fixa as versões compatíveis do React Native e das bibliotecas. O Expo muda bastante de uma versão para outra, então consulte sempre a documentação da versão do seu `package.json`. Por isso a regra de ouro é instalar pacotes com `npx expo install`, e não com `npm install`: o Expo escolhe a versão que combina com o SDK.

**Criando o projeto:**

```bash
npx create-expo-app@latest MeuMundoVisitado --template blank-typescript
cd MeuMundoVisitado
npx expo start
```

O modelo `blank-typescript` cria um `App.tsx` simples e um `tsconfig.json` com `"strict": true`, que liga as checagens mais rigorosas do TypeScript. Leia o QR code com o Expo Go: deve aparecer "Open up App.tsx to start working on your app!". Se aparecer, o ambiente está pronto.

## 3. Estrutura do projeto e dependências

O projeto separa quatro tipos de código: **dados**, **cálculos puros**, **estado** e **telas**. Essa separação é o que permite testar os cálculos sem abrir o celular.

```text
MeuMundoVisitado/
  App.tsx                  navegação: as 3 abas
  scripts/
    base195.json           códigos ISO dos 195 países da base
    gerar-dados.js         processa o GeoJSON do Natural Earth
  src/
    data/paises.json       atributos de cada país (gerado)
    data/mapa.json         polígonos simplificados (gerado)
    types.ts               tipos do app
    stats.ts               cálculos puros
    __tests__/stats.test.ts
    estilo.ts              cores e tamanhos para idosos
    paises.ts              acesso aos dados + confirmação de remoção
    VisitadosContext.tsx   estado global + AsyncStorage
    mapaHtml.ts            a página do Leaflet
    screens/MapaScreen.tsx
    screens/ViagensScreen.tsx
    screens/RelatorioScreen.tsx
```

**Dependências** (sempre com `npx expo install`):

```bash
npx expo install react-native-webview @react-native-async-storage/async-storage @react-navigation/native @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
npx expo install -- --save-dev jest-expo jest @types/jest
```

| Pacote | Para quê |
| --- | --- |
| `react-native-webview` | Mostrar uma página web (o mapa Leaflet) dentro do app |
| `@react-native-async-storage/async-storage` | Guardar dados no aparelho (chave e valor) |
| `@react-navigation/native` + `bottom-tabs` | Navegação por abas na parte de baixo |
| `react-native-screens`, `react-native-safe-area-context` | Exigidos pelo React Navigation |
| `jest`, `jest-expo`, `@types/jest` | Testes unitários |

No `package.json`, acrescente o script de testes e o preset do Jest:

```json
"scripts": { "test": "jest" },
"jest": { "preset": "jest-expo" }
```

## 4. Passo 1: os dados geográficos

O mapa precisa do contorno de cada país. Esses contornos vêm de um arquivo **GeoJSON**, um JSON padronizado para geografia: uma lista de *features*, cada uma com `properties` (nome, código, continente) e `geometry` (polígonos em pares `[longitude, latitude]`).

**Fonte:** Natural Earth, *Admin 0 – Countries*, escala **1:50m**, domínio público, arquivo `ne_50m_admin_0_countries.geojson` do repositório `nvkelso/natural-earth-vector`. A escala 1:110m é menor, mas não tem países pequenos como Vaticano e Mônaco, e a conta de 195 países ficaria errada.

**Por que processar por script.** O arquivo original tem cerca de 3 MB, com dezenas de campos que não usamos. Abri-lo no editor é lento e embutir tudo no app deixaria o bundle pesado. Um script Node lê o arquivo uma vez e gera dois arquivos enxutos:

- `src/data/paises.json` (≈ 30 KB): `iso`, `nome` em português, `continente`, `populacao` e `base195`;
- `src/data/mapa.json` (≈ 1,4 MB): só os polígonos, com coordenadas arredondadas a 2 casas (≈ 1 km de precisão, mais que suficiente para um mapa-múndi).

```js
// scripts/gerar-dados.js  (trecho)
const valido = (c) => c && c !== '-99';
const r = (n) => Math.round(n * 100) / 100; // 2 casas decimais

for (const f of ne.features) {
  const p = f.properties;
  // França e Noruega vêm com ISO_A3 = "-99": usamos o próximo campo válido
  const iso = [p.ISO_A3, p.ISO_A3_EH, p.ADM0_A3].find(valido);
  paises.push({
    iso,
    nome: p.NAME_PT || p.NAME,
    continente: continenteDe(p),
    populacao: p.POP_EST,
    base195: base195.has(iso),
  });
  features.push({ type: 'Feature', properties: { iso, nome }, geometry: simplificar(f.geometry) });
}
```

Rode com `node scripts/gerar-dados.js caminho/ne_50m_admin_0_countries.geojson`. O script também confere o resultado e imprime: 195 países da base encontrados, nenhum faltando, e a contagem por continente (África 54, Ásia 48, Europa 44, América do Norte 23, Oceania 14, América do Sul 12).

**Três armadilhas reais dos dados**, boas para discutir em aula:

1. **Códigos "-99".** França e Noruega não têm `ISO_A3` no arquivo. O script tenta `ISO_A3_EH` e depois `ADM0_A3`.
2. **"Seven seas (open ocean)".** Maldivas, Maurício e Seicheles estão nesse "continente". O script usa o campo `REGION_UN` para colocá-los na Ásia ou na África.
3. **A base de 195 países não está no GeoJSON.** O arquivo traz 242 polígonos, incluindo territórios como Groenlândia e Porto Rico. A lista dos 193 membros da ONU mais Vaticano e Palestina fica em `scripts/base195.json`, e o script marca `base195: true` nesses países. Assim o app **conta** a base a partir dos dados, em vez de ter o número 195 escrito no código.

**Lição:** dados do mundo real sempre têm exceções. Um script que valida e imprime um resumo a cada execução encontra esses problemas antes do usuário.

## 5. Passo 2: primeiro a interface, o mapa na tela (RF01)

O primeiro objetivo é ver o mapa-múndi no celular, com zoom, arraste e os países desenhados por cima. Só depois tratamos o toque.

**Escolha da abordagem.** O enunciado aceita três caminhos:

| Abordagem | Vantagem | Desvantagem |
| --- | --- | --- |
| **Leaflet dentro de WebView** (escolhida) | Roda no Expo Go; Leaflet já traz zoom, arraste, toque em polígonos e atribuição | O mapa vive numa página web: o app conversa com ela por mensagens |
| `react-native-maps` + `UrlTile` | Componentes nativos | No Android usa o Google Maps por baixo e pede chave de API; polígonos de 242 países pesam |
| Biblioteca pronta (`react-native-leaflet-view`) | Menos código | Menos controle e menos aprendizado |

**A página do mapa** fica numa string em `src/mapaHtml.ts`. O GeoJSON é importado como módulo (o Metro sabe ler `.json`) e embutido na página com `JSON.stringify`:

```ts
// src/mapaHtml.ts (versão do Passo 2)
import mapa from './data/mapa.json';

export const MAPA_HTML = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style> html, body, #mapa { margin: 0; height: 100%; } </style>
</head><body><div id="mapa"></div><script>
  var mapa = L.map('mapa', { preferCanvas: true, worldCopyJump: true, minZoom: 1 }).setView([0, 0], 2);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(mapa);
  var camada = L.geoJSON(${JSON.stringify(mapa)}, {
    style: { color: '#555', weight: 0.5, fillColor: '#FFFFFF', fillOpacity: 0.05 }
  }).addTo(mapa);
</script></body></html>`;
```

Pontos para explicar aos alunos:

- **Tiles** são os quadradinhos de imagem de 256 × 256 px que formam o mapa de fundo. O endereço `{z}/{x}/{y}` diz o zoom e a posição de cada um. O Leaflet só pede os tiles da área visível.
- **A atribuição "© OpenStreetMap contributors" é obrigatória** pela licença dos dados (ODbL). O Leaflet a mostra no canto do mapa a partir da opção `attribution`.
- **`preferCanvas: true`** desenha os 242 países num único `<canvas>`, em vez de 242 elementos SVG. No celular, isso deixa o zoom e o arraste bem mais fluidos.
- **`<meta charset="utf-8">`** garante que acentos apareçam certos dentro da página.

**A tela** só precisa mostrar essa página:

```tsx
// src/screens/MapaScreen.tsx (versão do Passo 2)
import WebView from 'react-native-webview';
import { MAPA_HTML } from '../mapaHtml';

const Mapa = WebView<object>; // veja a nota abaixo

export default function MapaScreen() {
  return (
    <Mapa
      originWhitelist={['*']}
      source={{ html: MAPA_HTML }}
      applicationNameForUserAgent="MeuMundoVisitado/1.0 (atividade academica)"
      style={{ flex: 1 }}
    />
  );
}
```

No `App.tsx`, por enquanto, retorne apenas `<MapaScreen />`. Rode `npx expo start`: o mapa deve aparecer com as fronteiras desenhadas.

**Nota sobre `WebView<object>`.** Na versão 14 do `react-native-webview`, os tipos declaram `class WebView<P = undefined>`. Com o React 19, isso faz o TypeScript achar que o componente não aceita nenhuma prop. Fixar o parâmetro genérico (`WebView<object>`) resolve o erro de tipos sem mudar nada na execução. É um bom exemplo de que o `tsc` às vezes acusa um defeito da biblioteca, e não do seu código.

**Nota sobre o `User-Agent`.** A política dos servidores de tiles do OpenStreetMap pede que cada aplicativo se identifique. A prop `applicationNameForUserAgent` acrescenta o nome do app a cada pedido de tile.

## 6. Passo 3: o app e o mapa conversam (RF02)

A página do mapa e o app são dois mundos separados: o Leaflet roda dentro do WebView, e o estado (quais países foram visitados) vive no React Native. Eles só trocam **mensagens de texto**, e o estado tem **uma única fonte**: o React Native.

![Caminho de um toque: 6 etapas entre a página e o app](imagens/bronze-caminho-do-toque.png)

A página nunca decide sozinha a cor de um país: ela avisa o toque e espera o app mandar a lista atualizada.

**Da página para o app: `postMessage`.** Cada país ganha um ouvinte de clique, que envia o código ISO como JSON. No fim do script, a página avisa que terminou de carregar:

```js
// dentro de MAPA_HTML
var visitados = {};
function cor(iso) {
  return visitados[iso]
    ? { color: '#7F4A10', weight: 1, fillColor: '#E69138', fillOpacity: 0.7 }
    : { color: '#555', weight: 0.5, fillColor: '#FFFFFF', fillOpacity: 0.05 };
}
var camada = L.geoJSON(${JSON.stringify(mapa)}, {
  style: function (f) { return cor(f.properties.iso); },
  onEachFeature: function (f, layer) {
    layer.on('click', function () {
      window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'toque', iso: f.properties.iso }));
    });
  }
}).addTo(mapa);

window.pintar = function (lista) {
  visitados = {};
  lista.forEach(function (iso) { visitados[iso] = true; });
  camada.setStyle(function (f) { return cor(f.properties.iso); });
};
window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'pronto' }));
```

**Do app para a página: `injectJavaScript`.** O app guarda uma referência ao WebView com `useRef` e, sempre que a lista muda, executa `window.pintar(...)` dentro da página:

```tsx
// src/screens/MapaScreen.tsx
export default function MapaScreen() {
  const { visitados, alternar } = useVisitados();
  const web = useRef<WebView<object>>(null);
  const [pronto, setPronto] = useState(false);
  const [aviso, setAviso] = useState('Toque em um país para marcar que você já esteve lá.');

  useEffect(() => {
    if (pronto) web.current?.injectJavaScript(`window.pintar(${JSON.stringify(visitados)}); true;`);
  }, [visitados, pronto]);

  function aoReceber(e: WebViewMessageEvent) {
    const msg = JSON.parse(e.nativeEvent.data);
    if (msg.tipo === 'pronto') setPronto(true);
    if (msg.tipo !== 'toque') return;
    const nome = nomeDoPais(msg.iso);
    if (visitados.includes(msg.iso)) {
      confirmarRemocao(msg.iso, () => { alternar(msg.iso); setAviso(`${nome} foi desmarcado.`); });
    } else {
      alternar(msg.iso);
      setAviso(`${nome} foi marcado como visitado.`);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <Text style={[estilo.texto, { padding: 12 }]}>{aviso}</Text>
      <Mapa ref={web} originWhitelist={['*']} source={{ html: MAPA_HTML }} onMessage={aoReceber} style={{ flex: 1 }} />
    </View>
  );
}
```

**Detalhes que costumam derrubar alunos:**

- **Esperar o `pronto`.** Se o app chamar `window.pintar` antes de a página carregar, a função ainda não existe e nada acontece. O estado `pronto` só libera a pintura depois da mensagem `{ tipo: 'pronto' }`.
- **O `true;` no fim.** O `injectJavaScript` precisa que o código injetado termine com um valor simples; `true;` evita avisos no Android.
- **Mensagens são texto.** Por isso `JSON.stringify` de um lado e `JSON.parse` do outro.
- **Confirmação antes de desmarcar.** Marcar é imediato; desmarcar abre um `Alert` com "Não" e "Sim, tirar". Para o público idoso, toda exclusão pede confirmação:

```ts
// src/paises.ts
export function confirmarRemocao(iso: string, remover: () => void) {
  Alert.alert('Desmarcar país', `Você quer tirar ${nomeDoPais(iso)} da sua lista de viagens?`, [
    { text: 'Não', style: 'cancel' },
    { text: 'Sim, tirar', style: 'destructive', onPress: remover },
  ]);
}
```

O aviso no topo da tela ("Brasil foi marcado como visitado") confirma cada toque em palavras, o que ajuda quem não percebe bem a mudança de cor.

## 7. Passo 4: estado global com Context e persistência (RF05)

A lista de países visitados é usada por três telas: o Mapa pinta, Minhas viagens lista e o Relatório calcula. Se cada tela tivesse o seu `useState`, elas ficariam dessincronizadas. A solução é um **Context**: o estado mora num componente no topo do app, e qualquer tela o lê com um hook.

```tsx
// src/VisitadosContext.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { alternarVisitado } from './stats';

const CHAVE = '@meumundo/visitados';

interface Valor {
  visitados: string[]; // códigos ISO alfa-3
  alternar: (iso: string) => void;
}

const Contexto = createContext<Valor>({ visitados: [], alternar: () => {} });

export function VisitadosProvider({ children }: { children: ReactNode }) {
  const [visitados, setVisitados] = useState<string[]>([]);
  const [carregado, setCarregado] = useState(false);

  // 1) Ao abrir o app: lê o que foi salvo
  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((txt) => txt && setVisitados(JSON.parse(txt)))
      .finally(() => setCarregado(true));
  }, []);

  // 2) A cada mudança: salva (só depois de ter carregado!)
  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE, JSON.stringify(visitados));
  }, [visitados, carregado]);

  const alternar = (iso: string) => setVisitados((v) => alternarVisitado(v, iso));
  return <Contexto.Provider value={{ visitados, alternar }}>{children}</Contexto.Provider>;
}

export const useVisitados = () => useContext(Contexto);
```

**Como ler esse código:**

- **AsyncStorage** é um armazém de chave e valor no aparelho, como o `localStorage` do navegador, mas assíncrono: toda leitura e escrita devolve uma *Promise*. Ele só guarda texto, por isso `JSON.stringify` para salvar e `JSON.parse` para ler.
- **O flag `carregado` evita apagar os dados.** Sem ele, na primeira renderização a lista ainda está vazia, o segundo `useEffect` roda e grava `[]` por cima do que estava salvo, antes de a leitura terminar. É o erro mais comum neste passo: vale provocar de propósito em aula, tirando o `if (carregado)`.
- **`setVisitados((v) => ...)`** usa a forma de função do setter, que sempre parte do valor mais recente. Isso evita perder um toque quando dois chegam seguidos.
- **A chave tem prefixo** (`@meumundo/`) para não colidir com outros dados no mesmo armazém. Nas versões seguintes, cidades e lugares ganham chaves próprias, e o que foi salvo no Bronze continua valendo.

Para o Context valer no app inteiro, o `VisitadosProvider` envolve a navegação no `App.tsx` (veja o Passo 5).

**Teste da persistência (RF05):** marque três países, feche o Expo Go pelo gerenciador de tarefas do Android e abra de novo. Os três devem continuar laranja.

## 8. A importância do cache

Cache é guardar perto o que custa caro buscar de novo: na memória, no disco do celular ou no navegador. Neste app ele aparece em cinco lugares, e cada um resolve um problema diferente:

| Onde | O que fica guardado | Por que importa | Como limpar |
| --- | --- | --- | --- |
| Memória do JavaScript | A string `MAPA_HTML` e o mapa `porIso` de `paises.ts`, calculados uma vez quando o módulo carrega | `JSON.stringify` de 1,4 MB a cada renderização travaria a tela; buscar um país numa lista de 242 a cada toque desperdiça tempo | Recarregar o app |
| AsyncStorage | A lista de países visitados | É a memória de longo prazo do app: sem ela, tudo some ao fechar (RF05) | Apagar os dados do Expo Go nas configurações do Android |
| Cache HTTP do WebView | Tiles do OpenStreetMap, `leaflet.js` e `leaflet.css` | Reabrir o mapa fica rápido e gasta menos dados móveis; os servidores do OSM, mantidos por voluntários, recebem menos pedidos | Automático; o navegador decide quando renovar |
| Cache do Metro | O código já transformado de cada arquivo | `npx expo start` sobe em segundos em vez de minutos | `npx expo start -c` |
| Expo Go | O último bundle baixado | Abrir o projeto de novo sem esperar o download inteiro | Fechar o projeto no Expo Go e ler o QR code de novo |

**Cache em memória: onde colocar o cálculo.** Repare que `MAPA_HTML` é uma constante no topo de `mapaHtml.ts`, e não algo montado dentro do componente. Tudo o que está dentro de uma função de componente roda de novo a cada renderização. O mesmo vale para o mapa de busca por código:

```ts
// src/paises.ts
export const PAISES = dados as Pais[];
const porIso = new Map(PAISES.map((p) => [p.iso, p])); // montado uma vez só
export const nomeDoPais = (iso: string) => porIso.get(iso)?.nome ?? iso;
```

**Cache de tiles e a política do OpenStreetMap.** Os servidores `tile.openstreetmap.org` são gratuitos e mantidos por uma fundação. A [política de uso](https://operations.osmfoundation.org/policies/tiles/) permite uso leve, desde que o app se identifique, mostre a atribuição e aproveite o cache normal do navegador. Ela **proíbe baixar o mundo inteiro em massa** para uso offline. Por isso o app deixa o cache por conta do WebView e não tenta guardar tiles por conta própria. Discuta com a turma: o que mudaria se o app tivesse 100 mil usuários? (Resposta: seria preciso um servidor de tiles próprio ou um provedor pago.)

**Cache demais também atrapalha.** Quando o script do Passo 1 gera um `mapa.json` novo e o app continua mostrando os dados antigos, ou quando um erro estranho persiste depois de corrigido, o suspeito é o cache do Metro. O comando `npx expo start -c` (de *clear*) refaz tudo do zero.

**Primeira abertura precisa de internet.** O Leaflet e os tiles vêm da rede. Depois de vistos, ficam no cache do WebView, mas o app não foi feito para funcionar totalmente offline. Esse é um bom exercício para depois (veja a última seção).

## 9. Passo 5: navegação em abas e Minhas viagens (RF06)

Com o mapa funcionando e o estado salvo, chegam as outras telas. O **React Navigation** com abas na parte de baixo combina com o público idoso: as três opções ficam sempre visíveis, com ícone e texto.

```tsx
// App.tsx
const Abas = createBottomTabNavigator();
const icone = (emoji: string) => () => <Text style={{ fontSize: 24 }}>{emoji}</Text>;

export default function App() {
  return (
    <SafeAreaProvider>
      <VisitadosProvider>
        <NavigationContainer>
          <Abas.Navigator
            screenOptions={{
              headerTitleStyle: { fontSize: 22 },
              tabBarActiveTintColor: COR.principal,
              tabBarLabelStyle: { fontSize: 18 },
              tabBarStyle: { height: 80, paddingBottom: 8 },
            }}
          >
            <Abas.Screen name="Mapa" component={MapaScreen} options={{ tabBarIcon: icone('🗺️') }} />
            <Abas.Screen name="Viagens" component={ViagensScreen} options={{ title: 'Minhas viagens', tabBarIcon: icone('📋') }} />
            <Abas.Screen name="Relatorio" component={RelatorioScreen} options={{ title: 'Relatório', tabBarIcon: icone('📊') }} />
          </Abas.Navigator>
        </NavigationContainer>
      </VisitadosProvider>
    </SafeAreaProvider>
  );
}
```

Repare na **ordem dos envoltórios**: o `VisitadosProvider` fica por fora do `NavigationContainer`, então as três telas enxergam o mesmo estado. O `SafeAreaProvider` evita que o conteúdo fique embaixo do entalhe da câmera ou da barra do sistema. Os ícones são emojis em `Text`, o que dispensa uma biblioteca de ícones.

**A tela Minhas viagens** ordena os países pelo nome e mostra um botão Remover em cada linha:

```tsx
// src/screens/ViagensScreen.tsx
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
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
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
```

**Pontos de aprendizado:**

- **`[...visitados].sort(...)`** copia a lista antes de ordenar. O `sort` altera o array original, e alterar o estado diretamente quebra o React.
- **`localeCompare(..., 'pt')`** ordena respeitando acentos: "África do Sul" fica junto do "A", e não no fim.
- **`FlatList`** só desenha as linhas visíveis, o que importa numa lista que pode passar de 100 itens. O `keyExtractor` precisa devolver uma chave **única**: o código ISO serve. (Numa versão posterior, usar o nome como chave causou um aviso, porque dois museus têm o mesmo nome.)
- **`ListEmptyComponent`** troca a tela vazia por uma instrução do que fazer.
- **`accessibilityLabel`** diz ao leitor de tela qual país cada botão remove.
- **A mesma `confirmarRemocao`** do mapa é reaproveitada aqui: a regra "toda exclusão pede confirmação" fica num lugar só.

## 10. Passo 6: types.ts, stats.ts e testes com Jest

Os cálculos do relatório ficam em **funções puras**: recebem dados, devolvem um resultado e não tocam em tela, rede ou AsyncStorage. Uma função pura dá sempre a mesma resposta para a mesma entrada, e por isso pode ser testada em milissegundos, sem celular.

**Os tipos** descrevem a forma dos dados. Se um campo mudar de nome, o `tsc` aponta todos os lugares que quebram:

```ts
// src/types.ts
export interface Pais {
  iso: string;        // ISO 3166-1 alfa-3, ex.: "BRA"
  nome: string;       // nome em português
  continente: string; // como vem no Natural Earth, ex.: "South America"
  populacao: number;
  base195: boolean;   // um dos 195 países (193 da ONU + Vaticano e Palestina)
}

export interface ResumoMundo { visitados: number; base: number; percentual: number; }
export interface ResumoContinente extends ResumoMundo { continente: string; }
```

**Os cálculos:**

```ts
// src/stats.ts
/** parte ÷ total × 100, com 1 casa decimal. Total zero devolve 0. */
export function percentual(parte: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((parte / total) * 1000) / 10;
}

/** "7,2%" */
export function formatarPercentual(valor: number): string {
  return valor.toFixed(1).replace('.', ',') + '%';
}

/** % do mundo: países visitados da base ÷ tamanho da base × 100. */
export function resumoMundo(paises: Pais[], visitados: string[]): ResumoMundo {
  const marcados = new Set(visitados);
  const base = paises.filter((p) => p.base195);
  const v = base.filter((p) => marcados.has(p.iso)).length;
  return { visitados: v, base: base.length, percentual: percentual(v, base.length) };
}

/** Liga/desliga um país sem alterar a lista original. */
export function alternarVisitado(visitados: string[], iso: string): string[] {
  return visitados.includes(iso) ? visitados.filter((i) => i !== iso) : [...visitados, iso];
}
```

`resumoPorContinente` segue a mesma ideia: agrupa os países da base num `Map` por continente, conta os visitados de cada grupo e traduz o nome ("South America" vira "América do Sul").

**Fórmulas do relatório:**

```latex
\%_{\text{mundo}} = \frac{\text{países visitados da base}}{\text{países da base (195)}} \times 100
```

```latex
\%_{\text{continente}} = \frac{\text{visitados da base no continente}}{\text{países da base no continente}} \times 100
```

Duas decisões para discutir: a base 195 é **contada a partir dos dados** (e não escrita como número fixo), e territórios como a Groenlândia podem ser marcados no mapa, mas **não entram na conta**.

**Os testes** usam países de mentira, fáceis de conferir de cabeça, e um teste com os dados reais:

```ts
// src/__tests__/stats.test.ts
import { describe, expect, it } from '@jest/globals';

const p = (iso: string, continente: string, base195 = true): Pais =>
  ({ iso, nome: iso, continente, populacao: 1, base195 });
const paises = [p('BRA', 'South America'), p('ARG', 'South America'),
  p('PRT', 'Europe'), p('ITA', 'Europe'), p('ESP', 'Europe'), p('GRL', 'North America', false)];

it('calcula com 1 casa decimal', () => expect(percentual(14, 195)).toBe(7.2));
it('total zero devolve 0', () => expect(percentual(3, 0)).toBe(0));
it('conta só países da base', () => {
  expect(resumoMundo(paises, ['BRA', 'GRL'])).toEqual({ visitados: 1, base: 5, percentual: 20 });
});
it('a base real tem 195 países em 6 continentes', () => {
  expect(resumoMundo(paisesReais as Pais[], []).base).toBe(195);
});
```

Rode com `npm test`. Dois cuidados que surgiram no projeto: com o TypeScript 6, `describe`, `it` e `expect` precisam ser importados de `@jest/globals` para o `tsc` reconhecê-los; e o teste com os dados reais protege contra um script de dados que, um dia, gere 194 países sem ninguém perceber.

## 11. Passo 7: o Relatório e a interface para idosos

A tela de Relatório só junta as peças: lê o estado do Context, chama as funções de `stats.ts` e mostra frases completas. Nenhum cálculo fica dentro do componente.

```tsx
// src/screens/RelatorioScreen.tsx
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
      <Text style={estilo.textoPequeno}>
        Base usada: {mundo.base} países (193 membros da ONU + Vaticano e Palestina).
      </Text>

      <Text style={estilo.titulo}>Por continente</Text>
      {continentes.map((c) => (
        <View key={c.continente} style={{ marginBottom: 16 }}>
          <Text style={estilo.texto}>
            {c.continente}: {c.visitados} de {c.base} ({formatarPercentual(c.percentual)})
          </Text>
          <View style={{ height: 16, backgroundColor: '#E5E5E5', borderRadius: 8 }}>
            <View style={{ height: 16, width: `${c.percentual}%`, backgroundColor: COR.visitado, borderRadius: 8 }} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
```

As barras são duas `View`: um trilho cinza e uma barra laranja com largura em porcentagem. Não é preciso biblioteca de gráficos. Como o relatório lê o mesmo Context do mapa, ele se atualiza sozinho a cada toque.

**Interface para idosos.** O enunciado pede fonte de no mínimo 18, botões de no mínimo 48 dp e linguagem simples. Para não depender da memória de cada programador, esses valores ficam num único arquivo:

```ts
// src/estilo.ts
export const COR = { fundo: '#FFFFFF', texto: '#1A1A1A', principal: '#0B5394', visitado: '#E69138', perigo: '#B00020' };

export const estilo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: COR.fundo, padding: 16 },
  titulo: { fontSize: 26, fontWeight: 'bold', color: COR.texto, marginBottom: 12 },
  texto: { fontSize: 20, color: COR.texto, lineHeight: 28 },
  textoPequeno: { fontSize: 18, color: '#444' },
  botao: { minHeight: 48, minWidth: 48, paddingHorizontal: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  textoBotao: { fontSize: 18, color: '#FFFFFF', fontWeight: 'bold' },
});
```

| Requisito | Como o app atende |
| --- | --- |
| Fonte ≥ 18 | O menor texto (`textoPequeno` e os botões) tem 18; o texto comum tem 20 e os títulos, 26 |
| Toque ≥ 48 dp | `minHeight` e `minWidth` de 48 em todo botão e abas com 80 de altura |
| Contraste | Texto quase preto sobre branco; o vermelho de Remover e o azul principal são escuros o bastante para texto branco |
| Ícone sempre com texto | "🗑 Remover", abas com emoji e nome |
| Linguagem simples | "Você conhece 14 dos 195 países do mundo (7,2%)", e não "Cobertura: 7,2%" |
| Confirmação antes de excluir | `confirmarRemocao` no Mapa e em Minhas viagens |

Um teste rápido de usabilidade: peça a uma pessoa mais velha da família para marcar três países sem nenhuma explicação e observe onde ela hesita.

## 12. Executar, verificar e depurar

O nível Bronze está pronto quando estes três comandos passam e o teste manual no celular funciona:

```bash
npx tsc --noEmit   # checagem de tipos, sem gerar arquivos
npm test           # testes de stats.ts
npx expo start     # leia o QR code com o Expo Go
```

**Roteiro de teste manual no celular:**

1. O mapa aparece com a atribuição "© OpenStreetMap contributors" no canto, e dá zoom e arraste.
2. Tocar no Brasil pinta de laranja e mostra "Brasil foi marcado como visitado".
3. Tocar de novo pede confirmação; "Não" mantém, "Sim, tirar" desmarca.
4. Minhas viagens lista os países em ordem alfabética; Remover pede confirmação.
5. O Relatório mostra "X dos 195" e as barras por continente, atualizadas.
6. Feche o Expo Go e abra de novo: as marcações continuam.

**Problemas reais que apareceram neste projeto** (bons exemplos de depuração para a turma):

| Sintoma | Causa | Solução |
| --- | --- | --- |
| `tsc`: "No overload matches this call" no `<WebView>` | Tipos do `react-native-webview` 14 incompatíveis com o React 19 | `const Mapa = WebView<object>;` (Passo 2) |
| `tsc`: "Cannot find name 'describe'" nos testes | TypeScript 6 não enxerga os globais do Jest sozinho | `import { describe, expect, it } from '@jest/globals'` |
| Marcações somem ao reabrir | O efeito de salvar gravou `[]` antes de a leitura terminar | Flag `carregado` (Passo 4) |
| Acentos viram "PaÃ­ses" ao testar a página do mapa no navegador | A página não declarava a codificação | `<meta charset="utf-8">` |
| "Encountered two children with the same key" | `key` repetida numa lista (dois itens com o mesmo nome) | Usar um identificador único como chave |
| `npx expo start`: "Port 8081 is unavailable" | Já há outro Metro rodando | Fechar o outro terminal, ou `--port 8090` |
| Dados novos não aparecem depois de rodar o script | Cache do Metro | `npx expo start -c` |
| Erro genérico "Não foi possível..." sem pista | O `catch` escondia a mensagem real | Mostrar `e.message` no alerta e usar `console.error`: o erro aparece no terminal do Metro |

**Onde olhar quando algo falha:**

- **Terminal do Metro:** `console.log` e `console.error` do app aparecem ali, e erros de bundle também.
- **Tela vermelha ou caixa "Console Error" no celular:** mostra o arquivo e a linha. O botão Copy copia o texto para colar na busca ou mostrar ao professor.
- **Dentro do WebView:** erros do JavaScript da página não aparecem no Metro. Para depurar a página, abra o mesmo HTML num navegador do computador e use as ferramentas de desenvolvedor (F12), simulando `window.ReactNativeWebView` com um objeto falso que guarda as mensagens. Foi assim que o mapa deste projeto foi testado sem emulador.

## 13. Exercícios e próximos passos

**Exercícios sobre o Bronze**, do mais simples ao mais desafiador:

1. Mostre no topo do Mapa quantos países já foram marcados ("Você marcou 12 países"), lendo o Context.
2. Escreva o teste de `resumoPorContinente` para um continente sem nenhum país visitado: o percentual deve ser 0.
3. Tire o `if (carregado)` do `VisitadosContext`, marque países, feche e reabra o app. Explique o que aconteceu e por quê.
4. Em Minhas viagens, agrupe os países por continente com `SectionList`.
5. Faça o mapa centralizar no país marcado por último (dica: uma nova função `window.centralizar(iso)` na página, chamada com `injectJavaScript`).
6. Desafio de cache: abra o app sem internet depois de usá-lo com internet. O que aparece? O que seria preciso para o mapa funcionar totalmente offline sem violar a política do OpenStreetMap?

**O caminho até o Ouro.** O repositório guarda cada etapa numa tag. Compare duas versões com `git diff bronze prata` para ver exatamente o que mudou:

| Tag | O que acrescenta | Conceitos novos |
| --- | --- | --- |
| `prata` | Cidades pela API Nominatim, importação de CSV, % de território, população e estados do Brasil | API REST com limite de 1 pedido por segundo e `User-Agent`, leitura de arquivos, validação linha a linha |
| `ouro` | Berços da civilização, maravilhas (Haversine), exportar CSV e relatório, estados por toque | Distância na esfera, compartilhamento de arquivos, segunda camada GeoJSON (IBGE) |
| `v2` a `v4` e `main` | Coleções (UNESCO, museus, capitais...), lembranças com foto, linha do tempo, leitura em voz alta, A+/A-, álbum em PDF, legenda e camadas no mapa, pontos turísticos dos 195 países, temas do álbum, ícone próprio e APK | Generalização com dados em JSON, fotos, `expo-print`, permissões de pasta no Expo Go, dados do Wikidata via QLever, EAS Build |

A ideia central do estudo de caso vale para todas as versões: **primeiro a interface aparece, depois o estado fica confiável, por fim os cálculos são isolados em funções puras e testadas.** Cada nova funcionalidade do Prata e do Ouro segue o mesmo caminho.

O caminho do Prata e do Ouro, passo a passo e com o mesmo formato deste tutorial, está em [Tutorial React Native: Meu Mundo Visitado (nível Ouro)](Tutorial_MeuMundoVisitado_Ouro.md).
