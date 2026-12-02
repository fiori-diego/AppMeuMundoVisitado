# Meu Mundo Visitado — nível Bronze (implementação de referência)

App em React Native + TypeScript (Expo) em que a pessoa toca nos países do mapa que já visitou e vê quanto do mundo conhece.
Atividade desafio de Desenvolvimento de Aplicativos (EGC181), FHO/UNIARARAS.

**Integrantes:** _(nome e R.A.)_ · **Nível alcançado:** Bronze

## O que já funciona (Bronze)

| Requisito | Onde |
|---|---|
| RF01 — mapa-múndi OSM com zoom, arraste e atribuição "© OpenStreetMap contributors" | `src/mapaHtml.ts`, `src/screens/MapaScreen.tsx` |
| RF02 — tocar marca o país (laranja); tocar de novo desmarca, com confirmação | `MapaScreen.tsx`, `src/paises.ts` |
| RF05 — marcações salvas no AsyncStorage | `src/VisitadosContext.tsx` |
| RF06 — lista dos países visitados com remoção (com confirmação) | `src/screens/ViagensScreen.tsx` |
| Relatório — % de países do mundo (base 195) e % por continente | `src/screens/RelatorioScreen.tsx`, `src/stats.ts` |
| 3 telas: Mapa, Minhas viagens, Relatório (abas inferiores) | `App.tsx` |
| Interface para idosos: fonte ≥ 18, botões ≥ 48 dp, ícones com texto | `src/estilo.ts` |

## Como executar

Pré-requisitos: Node.js 20+ e o app **Expo Go** no celular (mesma rede Wi-Fi do computador).

```bash
npm install
npx expo start        # leia o QR code com o Expo Go
npx tsc --noEmit      # checagem de tipos
npm test              # testes unitários de src/stats.ts (Jest)
```

O mapa precisa de internet (tiles do OpenStreetMap e o Leaflet vêm da rede).

## Abordagem de mapa: Leaflet dentro de WebView

- `react-native-webview` mostra uma página HTML (`src/mapaHtml.ts`) com **Leaflet 1.9.4** (via unpkg), tiles de `tile.openstreetmap.org` e os polígonos dos países já embutidos.
- Toque num país → a página envia `postMessage({ tipo: 'toque', iso })` → o app marca/desmarca e chama `window.pintar(listaDeIsos)` via `injectJavaScript` para recolorir.
- Por que essa abordagem: funciona no Expo Go sem chave de API nem código nativo, e o Leaflet já traz zoom, arraste, toque em polígonos e a caixa de atribuição.
- O WebView se identifica com `applicationNameForUserAgent`, como pede a política de uso dos tiles do OSM. Nada é baixado em massa nem guardado offline.

## Dados (GeoJSON)

- Fonte: **Natural Earth, Admin 0 – Countries, escala 1:50m** (domínio público), arquivo
  `ne_50m_admin_0_countries.geojson` do repositório `nvkelso/natural-earth-vector`.
  Usei 1:50m em vez de 1:110m porque a 1:110m não tem países pequenos como Vaticano e Mônaco.
- O arquivo original (~3 MB) é processado por `scripts/gerar-dados.js`:
  ```bash
  node scripts/gerar-dados.js caminho/ne_50m_admin_0_countries.geojson
  ```
  Ele gera:
  - `src/data/paises.json`: `iso`, `nome` (NAME_PT), `continente`, `populacao` (POP_EST) e `base195`;
  - `src/data/mapa.json`: só os polígonos, com coordenadas arredondadas a 2 casas (~1 km), cerca de 1,4 MB.
- Código ISO: usa `ISO_A3`; quando vem `-99` (França, Noruega…) usa `ISO_A3_EH` e depois `ADM0_A3`.
- Continente: campo `CONTINENT`. Os países que o Natural Earth coloca em "Seven seas (open ocean)" (Maldivas, Maurício, Seicheles…) recebem o continente pelo campo `REGION_UN`.
- `scripts/base195.json` lista os 195 códigos da base (193 membros da ONU + Vaticano e Palestina). O script confere que os 195 existem no GeoJSON. Resultado: África 54, Ásia 48, Europa 44, América do Norte 23, Oceania 14, América do Sul 12.

## Fórmulas (`src/stats.ts`, funções puras e testadas)

- **% de países do mundo** = países visitados da base ÷ total da base × 100. A base é contada a partir dos dados (`base195 = true`), dá 195 e é mostrada na tela.
- **% por continente** = países visitados da base no continente ÷ países da base no continente × 100.
- Percentuais com 1 casa decimal e vírgula (ex.: "Você conhece 14 dos 195 países do mundo (7,2%).").
- Territórios que não são países da base (Groenlândia, Porto Rico…) podem ser marcados no mapa, mas não entram nas contas.

## Estrutura

```
App.tsx                    navegação por abas
src/types.ts               tipos (Pais, ResumoMundo, ResumoContinente)
src/stats.ts               cálculos puros
src/__tests__/stats.test.ts
src/VisitadosContext.tsx   estado + AsyncStorage
src/paises.ts              dados dos países + confirmação de remoção
src/mapaHtml.ts            página do Leaflet
src/screens/               Mapa, Minhas viagens, Relatório
scripts/                   processamento do GeoJSON
```

## Limitações conhecidas

- Países muito pequenos (Vaticano, Mônaco, San Marino) exigem bastante zoom para tocar.
- Prata e Ouro (cidades com Nominatim, CSV, área/população, UFs, berços, maravilhas) ainda não foram feitos.
