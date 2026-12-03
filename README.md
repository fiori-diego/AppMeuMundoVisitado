# Meu Mundo Visitado — nível Ouro v5 (implementação de referência)

App React Native contendo níveis de acesso para determinação de cidades/países que você já visitou apresentando % de visita ao mundo.

Em React Native + TypeScript (Expo), a pessoa marca no mapa os países e as cidades que já visitou e vê quanto do mundo conhece.
Atividade desafio de Desenvolvimento de Aplicativos (EGC181), FHO/UNIARARAS.

**Integrantes:** _(nome e R.A.)_ · **Nível alcançado:** Ouro (v5: coleções com pontos turísticos, lembranças, linha do tempo, acessibilidade, álbum em PDF com temas, Minha casa e ícone próprio)

As versões anteriores estão nas tags `bronze`, `prata`, `ouro`, `v2`, `v3` e `v4` (ex.: `git checkout bronze`).

## Tutoriais (estudo de caso)

- [Nível Bronze](tutoriais/Tutorial_MeuMundoVisitado_Bronze.md): mapa em WebView, toque, contexto, cache e Expo, passo a passo.
- [Nível Ouro](tutoriais/Tutorial_MeuMundoVisitado_Ouro.md): coleções, CSV, lembranças, álbum em PDF e APK, construído sobre o Bronze.
- [Decisões de arquitetura (ADRs)](docs/adr/README.md): por que cada escolha foi feita, versão a versão, e o que foi descartado.
- [Testes](docs/testes/README.md): unidade, dados, componentes, E2E com Maestro e roteiro manual, organizados por versão.

## O que já funciona

| Requisito | Onde |
|---|---|
| RF01 — mapa-múndi OSM com zoom, arraste e atribuição "© OpenStreetMap contributors" | `src/mapaHtml.ts`, `src/screens/MapaScreen.tsx` |
| RF02 — tocar marca o país (laranja); tocar de novo desmarca, com confirmação | `MapaScreen.tsx`, `src/paises.ts` |
| RF03 — busca de cidade pelo nome na Nominatim; a cidade vira um marcador azul e o país dela é marcado | `src/nominatim.ts`, `src/screens/BuscaCidade.tsx` |
| RF04 — importação de CSV com validação; linhas inválidas são ignoradas e listadas | `src/csv.ts`, `src/screens/ImportarExportar.tsx` |
| Estados do Brasil por toque: botão **🇧🇷 Estados** no Mapa mostra as 27 UFs (malha do IBGE); tocar marca o estado (e o Brasil), tocar de novo desmarca com confirmação | `MapaScreen.tsx`, `src/mapaHtml.ts` |
| RF05 — países, estados e cidades salvos no AsyncStorage | `src/VisitadosContext.tsx` |
| RF06 — lista de países, estados e cidades com remoção (com confirmação) | `src/screens/ViagensScreen.tsx` |
| Exportar CSV: botão **📤 Exportar** em Minhas viagens gera `minhas_viagens.csv` (mesmo formato da importação) e abre o compartilhamento | `gerarCsv()` em `src/csv.ts`, `src/exportar.ts` |
| Relatório — % de países (base 195), % por continente, % do território, % da população, % dos estados do Brasil (e quais faltam), gráfico de barras | `src/screens/RelatorioScreen.tsx`, `src/stats.ts`, `src/relatorio.ts` |
| Ouro — berços da civilização, maravilhas do mundo (Haversine, 50 km), indicador livre (hemisférios) | `src/stats.ts`, `src/data/bercos.json`, `src/data/colecoes/maravilhas.json` |
| **v2 — Coleções de lugares**: Maravilhas do Mundo Moderno, Maravilhas da Natureza, Sete Cumes e 1.273 Patrimônios da UNESCO. Na aba **Lugares**, o botão **📍 Já estive aqui** marca o lugar, o país e (em patrimônios e maravilhas) a cidade | `src/colecoes.ts`, `src/data/colecoes/`, `src/screens/ColecoesView.tsx` |
| Ouro — compartilhar o relatório como texto (botão **📤 Compartilhar relatório**) | `textoRelatorio()` em `src/relatorio.ts` |
| **v3 — Lembranças**: em Minhas viagens, **📷 Lembrança** guarda foto (copiada para a pasta do app), frase e ano de cada país, cidade ou lugar | `src/screens/LembrancaModal.tsx`, `src/fotos.ts` |
| **v3 — Linha do tempo**: botão **🕰️ Linha do tempo** em Minhas viagens agrupa as viagens por década ("Anos 70"), com fotos e frases | `src/linhaDoTempo.ts`, `src/screens/LinhaDoTempo.tsx` |
| **v3 — Ouvir relatório**: **🔊 Ouvir relatório** lê o relatório em voz alta em português (`expo-speech`) | `paraFala()` em `src/relatorio.ts` |
| **v3 — A+/A-**: botões no cabeçalho de todas as telas aumentam ou diminuem as letras (4 tamanhos, fica salvo) | `src/fonte.tsx`, `criarEstilo()` em `src/estilo.ts` |
| **v4 — Álbum em PDF**: **📕 Álbum em PDF** no Relatório gera um PDF com o mapa (SVG feito dos polígonos), os números, os extremos e a linha do tempo com fotos, para imprimir ou enviar | `src/album.ts`, `exportarAlbum()` em `src/exportar.ts` |
| **v4 — Minha casa e extremos**: a pessoa escolhe a cidade onde mora; o relatório mostra a viagem mais longe de casa, os km de ida e volta e as cidades mais ao norte, sul, leste e oeste | `resumoCasa()` e `extremos()` em `src/stats.ts` |
| **v4 — Capitais** (202, dos 195 países) e **Museus com opção de 100** (`museus.json` + `museus-extra.json`) | `src/data/colecoes/` |
| **v5 — Pontos turísticos**: coleção com até 20 lugares mais conhecidos de cada país (3.046 no total, todos os 195 países), do Wikidata | `scripts/gerar-turismo.js`, `src/data/colecoes/turismo.json` |
| **v5 — Temas do álbum**: antes de gerar o PDF, a pessoa escolhe entre Clássico, Diário de viagem, Oceano, Natureza e Alto contraste | `TEMAS_ALBUM` em `src/album.ts`, `RelatorioScreen.tsx` |
| **v5 — Ícone e app instalável**: ícone gerado do próprio mapa, nome "Meu Mundo Visitado", tela de abertura e identificador Android para gerar o APK | `scripts/gerar-icone.py`, `app.json`, `eas.json` |
| 4 telas em abas: Mapa, Lugares (coleções e busca de cidade), Minhas viagens (com importar/exportar CSV), Relatório | `App.tsx` |
| RF08 — fonte ≥ 18, botões ≥ 48 dp, alto contraste, ícones sempre com texto, frases simples, confirmação antes de excluir | `src/estilo.ts`, `src/componentes.tsx` |

## Como executar

Pré-requisitos: Node.js 20+ e o app **Expo Go** no celular (mesma rede Wi-Fi do computador).

```bash
npm install
npx expo start        # leia o QR code com o Expo Go
npx tsc --noEmit      # checagem de tipos
npm test              # unidade + dados + componentes (Jest, 94 testes; veja docs/testes)
```

O mapa e a busca de cidades precisam de internet (tiles do OpenStreetMap, Leaflet e Nominatim vêm da rede).

Para testar a importação, copie `exemplo_viagens.csv` para o celular (Drive, e-mail, WhatsApp...) e use **Minhas viagens → 📂 Importar**.

## Abordagem de mapa: Leaflet dentro de WebView

- `react-native-webview` mostra uma página HTML (`src/mapaHtml.ts`) com **Leaflet 1.9.4** (via unpkg), tiles de `tile.openstreetmap.org` e os polígonos dos países já embutidos.
- Toque num país → a página envia `postMessage({ tipo: 'toque', iso })` → o app marca/desmarca e chama `window.pintar(listaDeIsos)` via `injectJavaScript` para recolorir.
- Por que essa abordagem: funciona no Expo Go sem chave de API nem código nativo, e o Leaflet já traz zoom, arraste, toque em polígonos e a caixa de atribuição.
- O WebView se identifica com `applicationNameForUserAgent`, como pede a política de uso dos tiles do OSM. Nada é baixado em massa nem guardado offline.

## Coleções de lugares (v2)

Patrimônios, maravilhas e montanhas usam **um único mecanismo**. Cada coleção é um JSON em `src/data/colecoes/`:

```json
{ "id": "cumes", "titulo": "Sete Cumes", "icone": "⛰️", "descricao": "...", "fonte": "...",
  "raioKm": 50, "adicionaCidade": false,
  "itens": [ { "id": "everest", "nome": "Monte Everest (8.849 m)", "local": "...", "lat": 27.98, "lon": 86.92, "paises": ["NPL", "CHN"] } ] }
```

Para criar uma coleção nova, basta um JSON nesse formato e uma linha em `src/colecoes.ts`. Toda a conta é feita por `resumoColecao()` em `stats.ts`.

| Coleção | Itens | Conta quando… | Fonte |
|---|---|---|---|
| 🗿 Maravilhas do Mundo Moderno | 7 | marcada, ou cidade a até 50 km | lista do enunciado |
| 🌿 Maravilhas da Natureza (2011) | 7 | marcada | lista oficial; coordenadas aproximadas |
| ⛰️ Sete Cumes | 7 | marcado ("visitei a região", não precisa ter escalado) | lista de Dick Bass (Kosciuszko na Oceania) |
| 🏔️ Cordilheiras (v3) | 19 | marcada | lista do projeto; coordenadas aproximadas |
| 🏜️ Desertos (v3) | 17 | marcado | lista do projeto; coordenadas aproximadas |
| 🖼️ Museus (v3/v4) | 50, ou 100 com **➕ Ver os 100 museus** | marcado, ou cidade a até 5 km | seleção do projeto; a **cidade vem no próprio JSON** |
| 🏙️ Capitais (v4) | 202 | marcada, ou cidade a até 20 km | **Wikidata (CC0)**; a cidade vem no JSON |
| 📸 Pontos turísticos (v5) | 3.046 (até 20 por país) | marcado, ou cidade a até 3 km | **Wikidata (CC0)** via QLever |
| 🏛️ Patrimônios da UNESCO | 1.273 | marcado, ou cidade a até 10 km | **Wikidata (CC0)** |

- **Já estive aqui:** o app faz uma geocodificação reversa na Nominatim (`/reverse`, `zoom=10`, nível de cidade) para descobrir a cidade e o país do lugar. A cidade é adicionada com o ponto do próprio lugar, porque a Nominatim devolve o centro do município, que pode ficar a dezenas de km. Se já existir uma cidade marcada a até 10 km, nada é duplicado. Sem internet, marca só o lugar e o país.
- O que é marcado ao tocar em **Já estive aqui** é decidido pela função pura `planoMarcacao()` em `stats.ts`:
  - **Museus** têm `cidade` (e `uf`, no Brasil) no JSON: a cidade entra direto, sem internet;
  - o **país** só é marcado sozinho quando o lugar fica em um país só. A Cordilheira dos Andes passa por 7 países e o Saara por 10: o app não adivinha por qual a pessoa passou e pede para marcar o país no Mapa. Por isso o Everest (Nepal/China) e as Cataratas do Iguaçu (Brasil/Argentina) também não marcam país sozinhos.
- Nos **Sete Cumes**, **Maravilhas da Natureza**, **Cordilheiras** e **Desertos** (`adicionaCidade: false`) não se cria cidade: a "cidade" de uma montanha ou de uma floresta não faz sentido e às vezes nem tem nome em português.
- Desmarcar um lugar não tira cidades nem países.
- **Coleção com extras** (v4): a coleção pode ter um segundo JSON com itens opcionais (`"extra"` em `src/colecoes.ts`). Os museus usam `museus.json` (50) e `museus-extra.json` (+50). Com o botão **➕ Ver os 100 museus**, `colecaoAtiva()` junta as duas listas e o percentual passa a ser sobre 100. A escolha fica salva, e um museu extra marcado continua salvo mesmo se a pessoa voltar para a lista de 50.
- **Capitais**: geradas por `scripts/gerar-capitais.js` (consulta SPARQL no topo). Países com mais de uma capital (Bolívia, África do Sul, Sri Lanka, Essuatíni, Iêmen, Palestina) entram com todas; Jacarta foi incluída à mão porque a Indonésia está em transição para Nusantara.
- **No mapa**, cada lugar marcado vira uma bolinha com a **cor e o emoji da sua coleção** (campo `"cor"` em cada JSON; paleta escolhida para ser distinguível por quem tem daltonismo, e o emoji garante que a cor não é a única pista). As cidades são bolinhas azul-escuras.
- **Legenda e camadas**: o botão **🗂️ Legenda**, no canto inferior esquerdo do mapa, abre um painel com as cores (países visitados e, no modo Estados, estados visitados) e uma caixinha por camada (Cidades, Museus, Capitais...), com a quantidade de cada uma. Desmarcar a caixinha esconde a camada. O painel só lista as camadas que têm algo marcado, e tocar nele não marca país.
- **Por que Wikidata e não a planilha da UNESCO:** os termos do site da UNESCO (whc.unesco.org) só permitem uso pessoal e não comercial, com autorização, e proíbem redistribuir. O Wikidata é domínio público (CC0) e traz nomes em português. O script `scripts/gerar-unesco.js` (a consulta SPARQL está no topo dele) junta as extensões ("1133bis" → 1133), usa as coordenadas das partes quando o sítio não tem a sua e exclui os sítios retirados da lista (ex.: Dresden, Liverpool). O resultado cobre os 1.273 sítios da lista atual (~120 KB). Os nomes sem tradução ficam em inglês.

## Lembranças e linha do tempo (v3)

- Cada lembrança pertence a um "alvo": `pais:BRA`, `cidade:<id>` ou `lugar:museus:masp`, e fica salva no AsyncStorage (`@meumundo/lembrancas`).
- A foto é escolhida na galeria (`expo-image-picker`) e **copiada** para `Paths.document/lembrancas/`, para não sumir se for apagada da galeria. Trocar ou apagar a lembrança apaga a cópia.
- A linha do tempo usa o ano da lembrança; para cidades, usa também o ano do CSV. Itens sem ano aparecem só como contagem, com a dica de como incluí-los.
- As funções `agruparPorDecada()` e `entradasDaLinhaDoTempo()` são puras e testadas.
- Limitação: as fotos não vão no CSV exportado (o CSV leva só texto).

## Pontos turísticos (v5)

- **Por que não TripAdvisor:** o conteúdo do TripAdvisor é protegido por direitos autorais e os termos de uso proíbem copiar ou extrair os dados. O Wikidata é domínio público (CC0).
- **O que é "importante":** o número de Wikipédias, em idiomas diferentes, que têm artigo sobre o lugar (`wikibase:sitelinks`). É objetivo e reproduzível: a Torre Eiffel e o Cristo Redentor aparecem no topo dos seus países.
- **Tipos considerados:** museu, castelo, palácio, fortaleza, catedral, igreja, mesquita, templo, parque nacional, parque, jardim, cachoeira, praia, ilha, montanha, lago, caverna, mirante, monumento, estátua, sítio arqueológico, local histórico, praça, ponte, torre, teatro.
- **Regras do script:** até 20 por país; no máximo 5 do mesmo tipo (para não serem só igrejas) e no máximo 2 ilhas, 2 lagos e 3 montanhas (ilhas como Kyushu são regiões inteiras, não pontos turísticos). Um lugar de fronteira aparece nos dois países (Cataratas do Iguaçu no Brasil e na Argentina).
- **Resultado:** os 195 países têm ao menos um lugar; 122 têm 15 ou mais. Países pequenos (ex.: Tuvalu) têm poucos lugares conhecidos no Wikidata.
- **Por que QLever:** a consulta no serviço oficial (query.wikidata.org) passa do tempo limite. O [QLever](https://qlever.dev/wikidata), da Universidade de Freiburg, responde em segundos sobre os mesmos dados. A consulta completa está no topo de `scripts/gerar-turismo.js`.

## Álbum em PDF e Minha casa (v4)

- O álbum é HTML montado por `albumHtml()` (função pura e testada) e convertido em PDF pelo `expo-print`. Textos digitados pela pessoa passam por `escaparHtml()`.
- O mapa do álbum é um SVG gerado por `mapaSvg()` com os polígonos do Natural Earth (projeção equirretangular, de 90° N a 60° S). Não usa tiles do OpenStreetMap: a política de uso não permite baixar tiles para gerar imagens.
- O PDF é gravado no cache do app (`Paths.cache`) antes de compartilhar: no Expo Go o `expo-sharing` não tem permissão para ler a pasta onde o `expo-print` salva o arquivo (erro "Not allowed to read file under given URL").
- As fotos são reduzidas para 800 px (`expo-image-manipulator`) e entram em base64, no máximo 20. Fotos de celular têm vários MB e deixariam o PDF enorme. Se mesmo assim o PDF falhar, o app gera o álbum sem as fotos e avisa. Em caso de erro, o alerta mostra o "detalhe técnico".
- As fotos novas das lembranças já são guardadas com no máximo 1600 px de largura.
- **Temas (v5)**: `TEMAS_ALBUM` define, para cada tema, a letra, o tamanho, as cores do texto e dos títulos e as cores do mapa (mar, terra, visitados). O mesmo tema pinta o HTML e o SVG do mapa. "Alto contraste" usa letra maior (21 pt) e só preto, branco e cinza, para imprimir sem cor.
- **Minha casa**: a cidade escolhida fica salva em `@meumundo/preferencias`. Distâncias em linha reta (Haversine); "ida e volta" = 2 × distância de casa até cada cidade visitada.

## Instalar no celular sem o Expo Go (APK)

O app já está configurado para ser instalado como qualquer outro, com ícone próprio:

- **Ícone:** `scripts/gerar-icone.py` (Python + Pillow) desenha um globo com o próprio `mapa.json` e gera `assets/icon.png`, os três arquivos do ícone adaptativo do Android (frente, fundo e monocromático) e a imagem da tela de abertura.
- **`app.json`:** nome "Meu Mundo Visitado", identificador Android `io.github.fioridiego.meumundovisitado` (troque antes do primeiro build, se quiser outro; depois de publicado na loja ele não pode mudar) e tela de abertura pelo plugin `expo-splash-screen`.
- **Internet:** o app instalado continua precisando de internet para o mapa (tiles e Leaflet) e para buscar cidades. Os dados marcados ficam no celular.

O `eas.json` já tem o perfil `preview`, que gera um **APK** para instalar direto no Android:

```bash
npx eas-cli@latest login                          # conta gratuita em expo.dev
npx eas-cli@latest build -p android --profile preview
```

Na primeira vez, o EAS pergunta o identificador do app (ex.: `br.edu.fho.meumundovisitado`) e cria a chave de assinatura. O build roda na nuvem da Expo (o plano gratuito tem uma cota mensal de builds) e termina com um link/QR code para baixar o `.apk`. No celular, é preciso permitir "instalar apps desconhecidos". Para gerar o APK localmente, sem nuvem, seria necessário o Android Studio (SDK + JDK) e `npx expo run:android --variant release`.

## Cidades (Nominatim) e CSV

- A busca usa `https://nominatim.openstreetmap.org/search` com `addressdetails=1` e `accept-language=pt-BR`. Do resultado vêm as coordenadas, o país (`country_code`, ligado ao `ISO_A2` do Natural Earth) e, no Brasil, a UF (`ISO3166-2-lvl4`, ex.: `BR-SP`).
- Regras da política de uso: no máximo 1 requisição por segundo (`esperarVez()` em `nominatim.ts`), `User-Agent` identificando o app e busca só quando a pessoa toca em **Buscar**, nunca a cada letra.
- CSV: `expo-document-picker` escolhe o arquivo, `File.text()` do `expo-file-system` lê e o `papaparse` interpreta. A validação fica em `interpretarCsv()`, uma função pura testada. Ela recusa tipo inválido, país desconhecido, cidade sem nome, UF inexistente, ano fora de 1900–ano atual e coordenadas incompletas ou fora do intervalo. Cidades sem coordenadas são procuradas na Nominatim, uma por segundo.
- `exemplo_viagens.csv` tem 19 linhas de dados: 3 países, 14 cidades (2 sem coordenadas: Cusco e Porto) e 2 linhas com erro de propósito (linha 19: país `XYZ`; linha 20: UF `ZZ`), para mostrar a mensagem de linhas ignoradas.
- Extensões do formato: `tipo = estado` guarda um estado marcado por toque (`estado,BRA,,SP,,,`) e `tipo = lugar` guarda um lugar de coleção, com a chave na coluna `cidade` (`lugar,EGY,unesco:89,,,,`). Assim o CSV exportado volta inteiro na importação (há teste de ida e volta).
- O CSV exportado tem uma linha `pais` por país marcado, uma `estado` por UF tocada, uma `lugar` por lugar de coleção e uma `cidade` por cidade (com coordenadas, 5 casas). O ano dos países do CSV importado não é guardado.
- Desmarcar um país também tira as cidades dele (o alerta avisa); desmarcar o Brasil tira também os estados. Desmarcar um estado tira as cidades daquele estado. Tirar uma cidade não desmarca o país.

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
- `src/data/ufs.json`: lista das 27 UFs (26 estados + DF) com o código do IBGE, base do indicador de estados.
- `src/data/ufs-mapa.json`: polígonos das UFs da **API de malhas do IBGE** (qualidade mínima, ~87 KB), gerados por `scripts/gerar-ufs.js`:
  ```bash
  # baixe: https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima&intrarregiao=UF
  node scripts/gerar-ufs.js caminho/ufs.geojson
  ```
- `src/data/bercos.json` e `src/data/maravilhas.json`: as listas de referência do enunciado.
- `scripts/base195.json` lista os 195 códigos da base (193 membros da ONU + Vaticano e Palestina). O script confere que os 195 existem no GeoJSON. Resultado: África 54, Ásia 48, Europa 44, América do Norte 23, Oceania 14, América do Sul 12.

## Fórmulas (`src/stats.ts`, funções puras e testadas)

- **% de países do mundo** = países visitados da base ÷ total da base × 100. A base é contada a partir dos dados (`base195 = true`), dá 195 e é mostrada na tela.
- **% por continente** = países visitados da base no continente ÷ países da base no continente × 100.
- **% do território mundial** = soma da área dos países visitados da base ÷ soma da área dos 195 países × 100.
- **% da população mundial** = soma do POP_EST dos países visitados da base ÷ soma do POP_EST dos 195 países × 100 ("lá vivem X% das pessoas do mundo").
- **% dos estados do Brasil** = UFs visitadas ÷ 27 × 100. Uma UF conta se foi marcada por toque **ou** se tem ao menos uma cidade visitada. A tela também lista as UFs que faltam.
- **Berços da civilização** = berços com pelo menos um país associado visitado ÷ 6 × 100.
- **Coleções** (maravilhas, natureza, cumes, UNESCO) = lugares que contam ÷ lugares da coleção × 100. Um lugar conta se foi marcado, ou, quando a coleção tem `raioKm`, se há uma cidade visitada a até essa distância. As **Maravilhas do Mundo Moderno** usam 50 km, como pede o enunciado. Distância pela fórmula de Haversine (R = 6371 km):
  `d = 2R · asin( √( sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2) ) )`, com φ = latitude e λ = longitude em radianos. A tela mostra a cidade mais próxima (ex.: "Rio de Janeiro, a 6 km").
- **Indicador livre – hemisférios** = quantos dos 4 hemisférios (Norte, Sul, Leste, Oeste) têm ao menos uma cidade visitada ÷ 4 × 100. Latitude/longitude 0 contam para os dois lados.
- Percentuais com 1 casa decimal e vírgula (ex.: "Você conhece 14 dos 195 países do mundo (7,2%).").
- Territórios que não são países da base (Groenlândia, Porto Rico, Antártida…) podem ser marcados no mapa, mas não entram em nenhuma das contas.
- Gráfico: barras horizontais feitas com `View` (componente `Barra`), sem biblioteca de gráficos.

## Estrutura

```
App.tsx                    navegação por abas
src/types.ts               tipos (Pais, Cidade, UF, Resumo, ResultadoCsv...)
src/stats.ts               cálculos puros
src/csv.ts                 leitura/validação e geração do CSV (puras)
src/relatorio.ts           junta todos os indicadores e gera o texto para compartilhar
src/colecoes.ts            lista das coleções (src/data/colecoes/*.json)
src/linhaDoTempo.ts        linha do tempo por década (pura)
src/fotos.ts               escolher e guardar fotos das lembranças
src/fonte.tsx              tamanho de letra (A+/A-) e useEstilo()
src/album.ts               HTML do álbum em PDF, mapa em SVG e temas (puras)
src/exportar.ts            salvar/compartilhar CSV (expo-sharing) e texto (Share)
src/nominatim.ts           serviço da API Nominatim
src/componentes.tsx        Botao e Barra (gráfico)
src/__tests__/             unidade/, dados/ e componentes/ (Jest + Testing Library)
.maestro/                  fluxos E2E (Maestro), um por versão
src/VisitadosContext.tsx   estado + AsyncStorage
src/paises.ts              dados dos países + confirmação de remoção
src/mapaHtml.ts            página do Leaflet
src/screens/               Mapa, Lugares (ColecoesView, BuscaCidade), Minhas viagens (ImportarExportar, LembrancaModal, LinhaDoTempo), Relatório
exemplo_viagens.csv        CSV de exemplo para a importação
scripts/                   processamento dos dados (países, UFs, UNESCO, capitais, turismo) e ícone
```

## Limitações conhecidas

- Países muito pequenos (Vaticano, Mônaco, San Marino) exigem bastante zoom para tocar.
- A cidade é adicionada pela busca; o toque longo com geocodificação reversa não foi feito (o enunciado pede uma das duas formas).
- O relatório é compartilhado como texto (não como imagem ou PDF).
- O indicador de hemisférios usa só as cidades; países marcados sem cidade não entram nele.
