# Meu Mundo Visitado — nível Prata (implementação de referência)

App em React Native + TypeScript (Expo) em que a pessoa marca no mapa os países e as cidades que já visitou e vê quanto do mundo conhece.
Atividade desafio de Desenvolvimento de Aplicativos (EGC181), FHO/UNIARARAS.

**Integrantes:** _(nome e R.A.)_ · **Nível alcançado:** Prata

A versão só com o Bronze está na tag `bronze` (`git checkout bronze`).

## O que já funciona

| Requisito | Onde |
|---|---|
| RF01 — mapa-múndi OSM com zoom, arraste e atribuição "© OpenStreetMap contributors" | `src/mapaHtml.ts`, `src/screens/MapaScreen.tsx` |
| RF02 — tocar marca o país (laranja); tocar de novo desmarca, com confirmação | `MapaScreen.tsx`, `src/paises.ts` |
| RF03 — busca de cidade pelo nome na Nominatim; a cidade vira um marcador azul e o país dela é marcado | `src/nominatim.ts`, `src/screens/AdicionarScreen.tsx` |
| RF04 — importação de CSV com validação; linhas inválidas são ignoradas e listadas | `src/csv.ts`, `AdicionarScreen.tsx` |
| RF05 — países e cidades salvos no AsyncStorage | `src/VisitadosContext.tsx` |
| RF06 — lista de países e cidades com remoção (com confirmação) | `src/screens/ViagensScreen.tsx` |
| Relatório — % de países (base 195), % por continente, % do território, % da população, % dos estados do Brasil (e quais faltam), gráfico de barras | `src/screens/RelatorioScreen.tsx`, `src/stats.ts` |
| 4 telas em abas: Mapa, Adicionar (cidade/CSV), Minhas viagens, Relatório | `App.tsx` |
| RF08 — fonte ≥ 18, botões ≥ 48 dp, alto contraste, ícones sempre com texto, frases simples, confirmação antes de excluir | `src/estilo.ts`, `src/componentes.tsx` |

## Como executar

Pré-requisitos: Node.js 20+ e o app **Expo Go** no celular (mesma rede Wi-Fi do computador).

```bash
npm install
npx expo start        # leia o QR code com o Expo Go
npx tsc --noEmit      # checagem de tipos
npm test              # testes unitários de src/stats.ts e src/csv.ts (Jest)
```

O mapa e a busca de cidades precisam de internet (tiles do OpenStreetMap, Leaflet e Nominatim vêm da rede).

Para testar a importação, copie `exemplo_viagens.csv` para o celular (Drive, e-mail, WhatsApp...) e use **Adicionar → Escolher arquivo CSV**.

## Abordagem de mapa: Leaflet dentro de WebView

- `react-native-webview` mostra uma página HTML (`src/mapaHtml.ts`) com **Leaflet 1.9.4** (via unpkg), tiles de `tile.openstreetmap.org` e os polígonos dos países já embutidos.
- Toque num país → a página envia `postMessage({ tipo: 'toque', iso })` → o app marca/desmarca e chama `window.pintar(listaDeIsos)` via `injectJavaScript` para recolorir.
- Por que essa abordagem: funciona no Expo Go sem chave de API nem código nativo, e o Leaflet já traz zoom, arraste, toque em polígonos e a caixa de atribuição.
- O WebView se identifica com `applicationNameForUserAgent`, como pede a política de uso dos tiles do OSM. Nada é baixado em massa nem guardado offline.

## Cidades (Nominatim) e CSV

- A busca usa `https://nominatim.openstreetmap.org/search` com `addressdetails=1` e `accept-language=pt-BR`. Do resultado vêm as coordenadas, o país (`country_code`, ligado ao `ISO_A2` do Natural Earth) e, no Brasil, a UF (`ISO3166-2-lvl4`, ex.: `BR-SP`).
- Regras da política de uso: no máximo 1 requisição por segundo (`esperarVez()` em `nominatim.ts`), `User-Agent` identificando o app e busca só quando a pessoa toca em **Buscar**, nunca a cada letra.
- CSV: `expo-document-picker` escolhe o arquivo, `File.text()` do `expo-file-system` lê e o `papaparse` interpreta. A validação fica em `interpretarCsv()`, uma função pura testada. Ela recusa tipo inválido, país desconhecido, cidade sem nome, UF inexistente, ano fora de 1900–ano atual e coordenadas incompletas ou fora do intervalo. Cidades sem coordenadas são procuradas na Nominatim, uma por segundo.
- `exemplo_viagens.csv` tem 19 linhas de dados: 3 países, 14 cidades (2 sem coordenadas: Cusco e Porto) e 2 linhas com erro de propósito (linha 19: país `XYZ`; linha 20: UF `ZZ`), para mostrar a mensagem de linhas ignoradas.
- Desmarcar um país também tira as cidades dele (o alerta avisa). Tirar uma cidade não desmarca o país.

## Dados (GeoJSON)

- Fonte: **Natural Earth, Admin 0 – Countries, escala 1:50m** (domínio público), arquivo
  `ne_50m_admin_0_countries.geojson` do repositório `nvkelso/natural-earth-vector`.
  Usei 1:50m em vez de 1:110m porque a 1:110m não tem países pequenos como Vaticano e Mônaco.
- O arquivo original (~3 MB) é processado por `scripts/gerar-dados.js`:
  ```bash
  node scripts/gerar-dados.js caminho/ne_50m_admin_0_countries.geojson
  ```
  Ele gera:
  - `src/data/paises.json`: `iso`, `iso2`, `nome` (NAME_PT), `continente`, `area` (km²), `populacao` (POP_EST) e `base195`;
  - `src/data/mapa.json`: só os polígonos, com coordenadas arredondadas a 2 casas (~1 km), cerca de 1,4 MB.
- Área: o Natural Earth não traz um campo de área, então o script calcula a área geodésica de cada país a partir dos polígonos originais (mesma fórmula do `@turf/area`, raio médio da Terra 6.371.008,8 m; os buracos são descontados). Ex.: Brasil ≈ 8,50 milhões de km².
- Código ISO: usa `ISO_A3`; quando vem `-99` (França, Noruega…) usa `ISO_A3_EH` e depois `ADM0_A3`.
- Continente: campo `CONTINENT`. Os países que o Natural Earth coloca em "Seven seas (open ocean)" (Maldivas, Maurício, Seicheles…) recebem o continente pelo campo `REGION_UN`.
- `src/data/ufs.json`: lista das 27 UFs (26 estados + DF), usada como base do indicador de estados.
- `scripts/base195.json` lista os 195 códigos da base (193 membros da ONU + Vaticano e Palestina). O script confere que os 195 existem no GeoJSON. Resultado: África 54, Ásia 48, Europa 44, América do Norte 23, Oceania 14, América do Sul 12.

## Fórmulas (`src/stats.ts`, funções puras e testadas)

- **% de países do mundo** = países visitados da base ÷ total da base × 100. A base é contada a partir dos dados (`base195 = true`), dá 195 e é mostrada na tela.
- **% por continente** = países visitados da base no continente ÷ países da base no continente × 100.
- **% do território mundial** = soma da área dos países visitados da base ÷ soma da área dos 195 países × 100.
- **% da população mundial** = soma do POP_EST dos países visitados da base ÷ soma do POP_EST dos 195 países × 100 ("lá vivem X% das pessoas do mundo").
- **% dos estados do Brasil** = UFs com ao menos uma cidade visitada ÷ 27 × 100. A tela também lista as UFs que faltam.
- Percentuais com 1 casa decimal e vírgula (ex.: "Você conhece 14 dos 195 países do mundo (7,2%).").
- Territórios que não são países da base (Groenlândia, Porto Rico, Antártida…) podem ser marcados no mapa, mas não entram em nenhuma das contas.
- Gráfico: barras horizontais feitas com `View` (componente `Barra`), sem biblioteca de gráficos.

## Estrutura

```
App.tsx                    navegação por abas
src/types.ts               tipos (Pais, Cidade, UF, Resumo, ResultadoCsv...)
src/stats.ts               cálculos puros
src/csv.ts                 leitura e validação do CSV (pura)
src/nominatim.ts           serviço da API Nominatim
src/componentes.tsx        Botao e Barra (gráfico)
src/__tests__/             testes de stats.ts e csv.ts
src/VisitadosContext.tsx   estado + AsyncStorage
src/paises.ts              dados dos países + confirmação de remoção
src/mapaHtml.ts            página do Leaflet
src/screens/               Mapa, Adicionar, Minhas viagens, Relatório
exemplo_viagens.csv        CSV de exemplo para a importação
scripts/                   processamento do GeoJSON
```

## Limitações conhecidas

- Países muito pequenos (Vaticano, Mônaco, San Marino) exigem bastante zoom para tocar.
- A cidade é adicionada pela busca; o toque longo com geocodificação reversa não foi feito (o enunciado pede uma das duas formas).
- Ouro (berços da civilização, maravilhas com Haversine, indicador livre, exportar o relatório) ainda não foi feito.
