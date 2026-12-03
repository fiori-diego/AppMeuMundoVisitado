# ADR 0002 – Mapa com Leaflet dentro de uma WebView

**Versão:** Bronze · **Status:** aceita

## Contexto
O app precisa pintar o polígono de cada país e reconhecer o toque num país. Precisa também funcionar no Expo Go (ADR 0001).

## Decisão
O mapa é uma página HTML com Leaflet 1.9 (`src/mapaHtml.ts`) aberta num `react-native-webview`. A página e o app conversam por mensagens:
- **da página para o app:** `postMessage` com `{tipo: 'pronto' | 'toque' | 'toqueUF'}`;
- **do app para a página:** `injectJavaScript` chamando `window.pintar(...)` e `window.modo(...)`.

A página usa `preferCanvas` para desenhar centenas de polígonos sem travar.

## Alternativas descartadas
- **react-native-maps:** no Android exige chave do Google Maps, desenhar 195 polígonos é pesado e não há toque por país pronto.
- **SVG desenhado à mão:** sem zoom, sem arrastar e sem fundo de ruas.

## Consequências
- (+) O GeoJSON entra direto no Leaflet. O toque no polígono é nativo do Leaflet.
- (−) São dois mundos (JS da página e JS do app) que só trocam texto. Todo estado mora no app, e a página só desenha.
- (−) Os tiles do OpenStreetMap têm política de uso: identificar o app (`applicationNameForUserAgent`), manter a atribuição e não baixar em massa.
- Armadilha registrada: sem `<meta charset="utf-8">` os acentos saíam errados na página.
