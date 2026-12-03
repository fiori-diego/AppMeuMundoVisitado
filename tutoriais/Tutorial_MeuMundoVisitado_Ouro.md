# Tutorial React Native: Meu Mundo Visitado (nível Ouro)

Atualizado em 3 de dezembro de 2026

## 1. Do Bronze ao Ouro

Este tutorial continua o do nível Bronze e leva o app **Meu Mundo Visitado** até o nível Ouro. O Bronze já tinha o mapa com toque nos países, a persistência, a lista de viagens e o relatório por continente. Agora o app passa a conversar com uma API pública, lê arquivos, calcula distâncias na esfera e exporta o que a pessoa marcou.

O nível Ouro inclui tudo o que o Prata pede, mais os itens próprios do Ouro:

| Nível | Requisito | Onde neste tutorial |
| --- | --- | --- |
| Prata | RF03: cidades pela busca da API Nominatim, com o país marcado automaticamente | Passo 1 |
| Prata | RF04: importar CSV, ignorando e informando as linhas inválidas | Passo 2 |
| Prata | % do território, % da população e % dos estados do Brasil, com os que faltam | Passo 4 |
| Prata | Gráfico no relatório | Passo 4 |
| Prata | RF08: acessibilidade para o público idoso (já iniciada no Bronze) | Todos os passos |
| Ouro | Berços da civilização e Maravilhas do Mundo Moderno (Haversine, 50 km) | Passo 6 |
| Ouro | Indicador livre (aqui: hemisférios visitados) | Passo 6 |
| Ouro | Código bem organizado (`types.ts`, `stats.ts` e testes) | Passo 8 |
| Ouro | Exportar ou compartilhar o relatório | Passo 7 |
| Extra | Exportar o CSV e marcar estados do Brasil por toque | Passos 5 e 7 |

**Antes de começar:** faça o [tutorial do Bronze](Tutorial_MeuMundoVisitado_Bronze.md), ou parta da tag `bronze` do repositório [AppMeuMundoVisitado](https://github.com/fiori-diego/AppMeuMundoVisitado). O resultado deste tutorial é a tag `ouro`. Para ver exatamente o que mudou entre os níveis, use `git diff bronze prata` e `git diff prata ouro`.

**Pacotes novos**, sempre instalados com `npx expo install` (todos rodam no Expo Go):

```bash
npx expo install expo-document-picker expo-file-system papaparse expo-sharing
npx expo install -- --save-dev @types/papaparse
```

**A ideia que guia todos os passos:** cada nova funcionalidade nasce como uma **função pura e testada** (validar o CSV, calcular a área, medir a distância) e só depois é ligada a uma tela. A parte que conversa com o mundo de fora (rede, arquivos, compartilhamento) fica em arquivos pequenos e separados.

## 2. Arquitetura do Ouro

O app do Ouro tem o dobro de arquivos do Bronze, mas a mesma organização em camadas. Cada camada só usa a de baixo, e o que dá para testar sem celular fica no meio, isolado.

![Arquitetura do nível Ouro: 5 camadas, das telas aos dados](imagens/ouro-arquitetura.png)

Ao ler o código, comece pelas funções puras: elas dizem **o que** o app calcula. As telas e os serviços dizem só **como** isso chega à pessoa.

## 3. Passo 1: cidades com a API Nominatim (RF03)

A pessoa digita "Araras", toca em Buscar, escolhe o resultado certo, e a cidade vira um marcador azul no mapa, com o Brasil marcado automaticamente. Quem responde é a **Nominatim**, a busca de endereços do OpenStreetMap: uma **API REST** gratuita, que recebe uma URL e devolve JSON.

**Um pedido e a resposta**, que vale testar no navegador antes de escrever código:

```text
https://nominatim.openstreetmap.org/search?q=Araras&format=jsonv2&addressdetails=1&limit=5&accept-language=pt-BR
```

```json
[{ "lat": "-22.3572020", "lon": "-47.3838715", "name": "Araras",
   "display_name": "Araras, São Paulo, Região Sudeste, Brasil",
   "address": { "city": "Araras", "state": "São Paulo", "ISO3166-2-lvl4": "BR-SP", "country_code": "br" } }]
```

Da resposta saem três coisas: as coordenadas (como **texto**, por isso o `Number(...)`), o país (`country_code`, de 2 letras) e, no Brasil, a UF (`ISO3166-2-lvl4` = `BR-SP`).

**A política de uso é parte do requisito.** A Nominatim é mantida por voluntários e exige: no máximo **1 pedido por segundo**, um **User-Agent** que identifique o app e **nada de autocompletar** a cada letra digitada. O serviço fica num arquivo só, que cuida disso:

```ts
// src/nominatim.ts
const USER_AGENT = 'MeuMundoVisitado/1.0 (atividade academica EGC181 FHO/UNIARARAS)';
let ultima = 0;

// Espera o tempo que faltar para completar 1,1 s desde o último pedido.
async function esperarVez() {
  const espera = ultima + 1100 - Date.now();
  if (espera > 0) await new Promise((r) => setTimeout(r, espera));
  ultima = Date.now();
}

export async function buscarLugares(texto: string, paises: Pais[], iso2?: string, limite = 5): Promise<Lugar[]> {
  await esperarVez();
  const params = new URLSearchParams({ q: texto, format: 'jsonv2', addressdetails: '1', limit: String(limite), 'accept-language': 'pt-BR' });
  if (iso2) params.set('countrycodes', iso2.toLowerCase());
  const resp = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { headers: { 'User-Agent': USER_AGENT } });
  if (!resp.ok) throw new Error(`Nominatim respondeu ${resp.status}`);
  const dados: RespostaNominatim[] = await resp.json();
  // ... converte cada resultado em { descricao, cidade: { nome, paisIso, uf, lat, lon } }
}
```

**Ligando o país da Nominatim ao do mapa.** A Nominatim usa o código de 2 letras (`br`), e o app usa o de 3 (`BRA`). O script de dados do Bronze passa a gravar também o `iso2` de cada país (campos `ISO_A2` e `ISO_A2_EH` do Natural Earth). A conversão vira uma busca num `Map`.

**Na tela**, a busca só dispara no botão (ou no Enter do teclado), nunca no `onChangeText`. Enquanto espera, o botão fica desabilitado e aparece um `ActivityIndicator`. Se a rede falhar, a mensagem é humana: "Não foi possível buscar agora. Verifique a internet e tente de novo."

**Ao escolher um resultado**, o app adiciona a cidade e marca o país dela, como o RF03 pede. Isso fica numa função do estado (Passo 3), e não na tela.

**Para discutir em aula:** por que a espera fica no serviço, e não na tela? Porque a importação de CSV (Passo 2) também chama a Nominatim, uma cidade depois da outra, e as duas precisam obedecer ao mesmo limite.

## 4. Passo 2: importar CSV com validação (RF04)

Quem viajou a vida toda não vai tocar em 40 países um por um. Um filho ou neto pode montar uma planilha, salvar como CSV e importar de uma vez. O formato é o do enunciado:

```csv
tipo,pais_iso3,cidade,uf_estado,ano,latitude,longitude
pais,PRT,,,1998,,
cidade,BRA,Araras,SP,1975,-22.3572,-47.3842
cidade,PER,Cusco,,2012,,
pais,XYZ,,,2000,,
```

A importação tem três etapas, e só a do meio é lógica de negócio:

1. **Escolher e ler o arquivo:** `expo-document-picker` abre o seletor do Android e `new File(uri).text()`, do `expo-file-system`, lê o conteúdo.
2. **Interpretar e validar:** uma função **pura**, `interpretarCsv`, recebe o texto e devolve as linhas válidas e a lista de erros com o número da linha.
3. **Completar e salvar:** cidades sem coordenadas são procuradas na Nominatim, uma por segundo, e tudo entra no estado.

```ts
// src/csv.ts (trecho)
export function interpretarCsv(texto: string, paises: Pais[], ufs: UF[]): ResultadoCsv {
  const resultado: ResultadoCsv = { paises: [], ufs: [], cidades: [], erros: [] };
  const conhecidos = new Set(paises.map((p) => p.iso));
  const { data, meta } = Papa.parse<Record<string, string>>(texto.replace(/^﻿/, ''), {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  const faltando = CABECALHO.filter((c) => !meta.fields?.includes(c));
  if (faltando.length) {
    resultado.erros.push({ linha: 1, motivo: `cabeçalho sem a(s) coluna(s): ${faltando.join(', ')}` });
    return resultado;
  }
  data.forEach((bruta, i) => {
    const linha = i + 2; // linha 1 = cabeçalho
    const v = (c: string) => (bruta[c] ?? '').trim();
    const erro = (motivo: string) => resultado.erros.push({ linha, motivo });
    const iso = v('pais_iso3').toUpperCase();
    if (!conhecidos.has(iso)) return erro(`país desconhecido (${iso || 'vazio'})`);
    // ... tipo, ano entre 1900 e o ano atual, UF existente, latitude e longitude juntas e no intervalo
  });
  return resultado;
}
```

**Detalhes que fazem diferença:**

- **`﻿`** é o BOM, um caractere invisível que o Excel coloca no começo de arquivos UTF-8. Sem tirá-lo, a primeira coluna vira "﻿tipo" e o cabeçalho "falha" sem motivo aparente.
- **`return erro(...)` dentro do `forEach`** encerra só aquela linha e segue para a próxima. Uma linha ruim nunca derruba a importação inteira.
- **A linha informada é a do arquivo** (`i + 2`), para a pessoa achar o erro na planilha.
- **A mensagem final segue o enunciado:** "2 linhas não puderam ser importadas: linha 19 – país desconhecido (XYZ); linha 20 – UF desconhecida (ZZ)", gerada por `descreverErros()`.

O projeto traz um `exemplo_viagens.csv` com 19 linhas de dados: 3 países, 14 cidades (2 sem coordenadas, Cusco e Porto) e 2 linhas com erro **de propósito**, para mostrar a validação. Um teste confere exatamente esse resultado, e assim o arquivo de exemplo nunca fica desatualizado.

## 5. Passo 3: o estado cresce (cidades e estados)

No Bronze, o estado era uma lista de códigos de país. Agora ele guarda também **cidades** e **estados do Brasil marcados por toque**. O tipo `Cidade` descreve o que cada cidade carrega:

```ts
// src/types.ts
export interface Cidade {
  id: string;
  nome: string;
  paisIso: string; // alfa-3
  uf?: string;     // sigla da UF, só para cidades do Brasil
  ano?: number;
  lat: number;
  lon: number;
}
```

**Uma chave por tipo de dado no AsyncStorage.** Em vez de um objetão, cada lista tem sua chave, e as três são lidas juntas com `multiGet`:

```ts
// src/VisitadosContext.tsx (trecho)
const CHAVE_PAISES = '@meumundo/visitados'; // a mesma do Bronze
const CHAVE_CIDADES = '@meumundo/cidades';
const CHAVE_UFS = '@meumundo/ufs';

useEffect(() => {
  AsyncStorage.multiGet([CHAVE_PAISES, CHAVE_CIDADES, CHAVE_UFS])
    .then(([[, p], [, c], [, u]]) => {
      if (p) setVisitados(JSON.parse(p));
      if (c) setCidades(JSON.parse(c));
      if (u) setUfs(JSON.parse(u));
    })
    .finally(() => setCarregado(true));
}, []);
```

Manter a chave do Bronze é uma decisão de **migração de dados**: quem já usava o app atualiza e continua com seus países marcados. Vale perguntar à turma o que aconteceria se a chave fosse renomeada.

**As regras de negócio moram no Context, e não nas telas:**

| Ação | O que acontece |
| --- | --- |
| Adicionar cidade | Entra na lista e o país dela é marcado (RF03) |
| Desmarcar um país | As cidades dele também saem; desmarcar o Brasil tira também os estados. O alerta avisa antes |
| Desmarcar um estado | As cidades daquele estado também saem |
| Remover uma cidade | O país continua marcado |

Assim, a busca, a importação e o mapa chamam as mesmas funções (`adicionarCidades`, `alternar`, `alternarUF`) e obedecem às mesmas regras.

**Marcadores no mapa.** A função `window.pintar` da página ganha novos parâmetros, e o mesmo `useEffect` do Bronze passa a enviar também as cidades:

```ts
const pontos = cidades.map((c) => ({ nome: c.nome, lat: c.lat, lon: c.lon }));
web.current?.injectJavaScript(
  `window.pintar(${JSON.stringify(visitados)}, ${JSON.stringify(pontos)}, ${JSON.stringify(ufsContadas)}); true;`,
);
```

Dentro da página, cada cidade vira um `L.circleMarker` com o nome no `bindTooltip`. A página continua sem estado próprio: ela só desenha o que o app manda.

## 6. Passo 4: território, população, estados e gráfico

Três indicadores novos, cada um uma função pura em `stats.ts`.

**População.** O GeoJSON do Natural Earth traz o campo `POP_EST` (estimativa de 2019 para os 195 países). A função soma os visitados e divide pelo total da base:

```ts
// src/stats.ts
export function resumoSoma(paises: Pais[], visitados: string[], campo: 'area' | 'populacao'): Resumo {
  const marcados = new Set(visitados);
  let v = 0;
  let total = 0;
  for (const p of paises) {
    if (!p.base195) continue;
    total += p[campo];
    if (marcados.has(p.iso)) v += p[campo];
  }
  return { visitados: v, base: total, percentual: percentual(v, total) };
}
```

A mesma função serve para a área: só muda o campo. Aqui `visitados` e `base` são **somas**, e não contagens. O comentário no código deixa isso explícito.

**Território: a área não vem pronta.** O Natural Earth não tem um campo de área. O script de dados calcula a **área geodésica** de cada país a partir dos próprios polígonos, com a mesma fórmula da biblioteca `@turf/area` (que considera a Terra como esfera):

```latex
A_{\text{anel}} = \frac{R^2}{2} \left| \sum_{i} (\lambda_{i+1} - \lambda_{i-1}) \sin \varphi_i \right|, \qquad R = 6\,371\,008{,}8 \text{ m}
```

A área de um polígono é a do anel externo menos a dos buracos (um lago, um enclave). Conferência de sanidade: o Brasil dá cerca de 8,50 milhões de km², perto do valor oficial. Bom exercício: por que não dá para calcular a área com a fórmula do plano (base vezes altura) sobre latitude e longitude?

**Estados do Brasil.** Uma UF conta se a pessoa a marcou por toque ou se tem ao menos uma cidade do Brasil com aquela sigla:

```ts
export function ufsVisitadas(cidades: Cidade[], ufsMarcadas: string[] = []): string[] {
  const deCidades = cidades.filter((c) => c.paisIso === 'BRA' && c.uf).map((c) => c.uf as string);
  return [...new Set([...ufsMarcadas, ...deCidades])];
}
```

A base de 27 (26 estados e o Distrito Federal) vem de `src/data/ufs.json`, e o relatório lista pelo nome os estados que faltam.

**O gráfico**, que o Prata exige, é de barras horizontais e usa só `View`, sem biblioteca de gráficos:

```tsx
// src/componentes.tsx
export function Barra({ rotulo, percentual, valor }: { rotulo: string; percentual: number; valor: string }) {
  return (
    <View style={{ marginBottom: 14 }} accessible accessibilityLabel={`${rotulo}: ${valor}`}>
      <Text style={estilo.texto}>{rotulo}: <Text style={{ fontWeight: 'bold' }}>{valor}</Text></Text>
      <View style={{ height: 20, backgroundColor: '#E5E5E5', borderRadius: 10, marginTop: 4 }}>
        <View style={{ height: 20, width: `${Math.min(percentual, 100)}%`, backgroundColor: COR.visitado, borderRadius: 10 }} />
      </View>
    </View>
  );
}
```

O `accessible` com `accessibilityLabel` faz o leitor de tela anunciar "Território: 37,1%" de uma vez, em vez de ler peça por peça.

No relatório, as frases continuam em linguagem simples: "Esses países somam 37,1% das terras do mundo e lá vivem 21,6% das pessoas do mundo."

## 7. Passo 5: estados do Brasil por toque

Muita gente lembra "já fui à Bahia" sem lembrar a cidade. Por isso o mapa ganha dois botões no topo, **🌍 Países** e **🇧🇷 Estados**. No modo Estados, o mapa aproxima o Brasil e mostra as 27 UFs, cada uma com a sigla no centro.

**A segunda camada de dados** vem da API de malhas do IBGE, que devolve os contornos das UFs em GeoJSON:

```text
https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima&intrarregiao=UF
```

Cada UF vem identificada pelo **código numérico do IBGE** (`codarea`: 35 = SP, 33 = RJ...), e não pela sigla. O script `scripts/gerar-ufs.js` troca o código pela sigla usando `src/data/ufs.json` e arredonda as coordenadas, gerando `ufs-mapa.json` com cerca de 87 KB. Se aparecer um código desconhecido, o script para com erro, em vez de gerar dados errados em silêncio.

**Na página do mapa, um "modo".** A camada de UFs só entra no mapa no modo Estados, e o toque em país fica desligado nesse modo, para o mesmo dedo não marcar o Brasil e o estado ao mesmo tempo:

```js
// dentro de MAPA_HTML
var modo = 'pais';
layer.on('click', function () {           // toque num país
  if (modo !== 'pais') return;
  window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'toque', iso: f.properties.iso }));
});

window.modo = function (m) {
  modo = m;
  if (m === 'uf') { camadaUF.addTo(mapa); mapa.fitBounds(camadaUF.getBounds()); }
  else { mapa.removeLayer(camadaUF); }
};
```

O toque numa UF envia outra mensagem, `{ tipo: 'toqueUF', sigla: 'BA' }`. O `aoReceber` da tela distingue as duas pelo campo `tipo`, que é o mesmo protocolo de mensagens do Bronze, só que com mais um tipo.

**Regras ao tocar num estado:** se ele ainda não conta, é marcado e o Brasil também. Se já conta (por toque ou por ter uma cidade), o app pede confirmação e avisa quantas cidades daquele estado vão sair. Os estados visitados ficam verdes, uma cor diferente do laranja dos países.

## 8. Passo 6: berços, maravilhas (Haversine) e indicador livre

Os três indicadores culturais do Ouro usam **listas de referência em JSON**, como o enunciado pede, e uma função pura cada.

**Berços da civilização** (`src/data/bercos.json`). Um berço conta se a pessoa esteve em pelo menos um dos países associados:

```json
[
  { "nome": "Mesopotâmia", "paises": ["IRQ", "SYR"] },
  { "nome": "Egito Antigo (Vale do Nilo)", "paises": ["EGY"] },
  { "nome": "Mesoamérica", "paises": ["MEX", "GTM", "BLZ", "HND"] }
]
```

A função devolve, além do total, **o motivo** de cada berço contar ("Egito"). Na tela isso vira "✅ Egito Antigo (Vale do Nilo) (Egito)": a pessoa entende de onde veio o número.

**Maravilhas do Mundo Moderno** (`src/data/maravilhas.json`, com as coordenadas do enunciado). Uma maravilha conta se há uma cidade marcada a até **50 km** dela. Para medir distância entre dois pontos da Terra, usa-se a **fórmula de Haversine**, que considera a curvatura da esfera:

```latex
d = 2R \arcsin \sqrt{ \sin^2\!\left(\frac{\Delta\varphi}{2}\right) + \cos\varphi_1 \cos\varphi_2 \sin^2\!\left(\frac{\Delta\lambda}{2}\right) }, \qquad R = 6371 \text{ km}
```

```ts
// src/stats.ts
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
```

Os testes conferem a fórmula com valores conhecidos: distância zero no mesmo ponto, 1 grau de latitude ≈ 111,2 km e Rio–São Paulo entre 350 e 365 km. A tela mostra a cidade mais próxima: "✅ Cristo Redentor (Rio de Janeiro, a 6 km)".

**Por que não usar a distância do plano** (Pitágoras sobre latitude e longitude)? Porque 1 grau de longitude mede 111 km no Equador e quase zero perto dos polos. Peça à turma para calcular Roma–Coliseu pelas duas fórmulas e comparar.

**Indicador livre: hemisférios.** Em quantos dos 4 hemisférios (Norte, Sul, Leste, Oeste) há ao menos uma cidade visitada. A escolha é didática: só precisa das coordenadas que já existem, e a regra de fronteira (latitude 0 conta para os dois lados) rende uma boa discussão sobre casos-limite nos testes.

**Tudo junto no relatório.** Uma função pura, `calcularRelatorio()` em `src/relatorio.ts`, chama todas as outras e devolve um objeto com todos os indicadores. A tela só mostra; o texto para compartilhar (Passo 7) usa o mesmo objeto. Assim os números da tela e do texto nunca divergem.

## 9. Passo 7: exportar o CSV e compartilhar o relatório

O Ouro pede que o relatório possa ser exportado ou compartilhado. O app faz isso de duas formas: o **relatório em texto**, para mandar no WhatsApp ou por e-mail, e o **CSV das viagens**, para guardar uma cópia ou levar para outro celular.

**Relatório em texto: a API `Share` do próprio React Native.** Não precisa de pacote: ela abre a janela de compartilhar do Android com o texto pronto.

```ts
// src/exportar.ts
export async function compartilharTexto(texto: string): Promise<void> {
  await Share.share({ message: texto, title: 'Meu Mundo Visitado' });
}
```

O texto é montado por `textoRelatorio()`, uma função pura testada:

```text
🌍 Meu Mundo Visitado

Conheço 39 dos 195 países do mundo (20,0%).
Esses países somam 37,1% das terras do mundo e lá vivem 21,6% das pessoas.
Estados do Brasil: 15 de 27 (55,6%).
...
Maravilhas do mundo: 2 de 7 – Cristo Redentor, Coliseu.
```

**CSV: gravar um arquivo e compartilhar o arquivo.** Arquivos precisam de dois pacotes: `expo-file-system` para gravar e `expo-sharing` para abrir o compartilhamento:

```ts
// src/exportar.ts
export async function exportarCsv(conteudo: string): Promise<void> {
  const arquivo = new File(Paths.cache, 'minhas_viagens.csv');
  arquivo.create({ overwrite: true });
  await arquivo.write(conteudo);
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartilhamento indisponível neste aparelho');
  await Sharing.shareAsync(arquivo.uri, { mimeType: 'text/csv', dialogTitle: 'Enviar minhas viagens' });
}
```

**Por que `Paths.cache`.** No Expo Go, cada projeto só pode ler e compartilhar arquivos das próprias pastas. Um arquivo fora delas dá o erro "Not allowed to read file under given URL". Esse erro apareceu de verdade numa versão posterior, ao compartilhar um PDF gerado em outra pasta. A solução foi a mesma: gravar o arquivo no cache do app antes de compartilhar.

**O CSV exportado volta igual na importação.** A função pura `gerarCsv()` usa o `Papa.unparse` (que trata vírgulas e aspas dentro dos nomes, como "Roma, a eterna") e escreve no mesmo formato da importação. Para os estados marcados por toque, que o formato do enunciado não previa, o app criou uma extensão: o tipo de linha `estado`.

```csv
tipo,pais_iso3,cidade,uf_estado,ano,latitude,longitude
pais,BRA,,,,,
estado,BRA,,RJ,,,
cidade,BRA,Araras,SP,1975,-22.35720,-47.38420
```

Um teste de **ida e volta** gera o CSV, importa de novo e confere que países, estados e cidades voltaram iguais. É o jeito mais barato de garantir que exportar e importar continuem compatíveis quando um dos dois mudar.

## 10. Passo 8: testes, organização e armadilhas

No nível Ouro o projeto tem 31 testes, que rodam em cerca de 2 segundos com `npm test`. Eles cobrem só funções puras: nenhum precisa de celular, rede ou arquivo de verdade.

| Arquivo de teste | O que garante |
| --- | --- |
| `stats.test.ts` | Percentuais, soma de área e população, UFs que faltam, Haversine com distâncias conhecidas, berços, maravilhas no limite de 50 km, hemisférios |
| `csv.test.ts` | O exemplo do enunciado, cada tipo de linha inválida com o número certo, cabeçalho errado, o arquivo `exemplo_viagens.csv` e a ida e volta da exportação |
| `relatorio.test.ts` | O relatório completo com os dados reais e o texto para compartilhar |

**A regra de organização** é a mesma do Bronze, agora com mais arquivos:

- **Funções puras e testadas:** `stats.ts`, `csv.ts`, `relatorio.ts`.
- **Conversa com o mundo de fora:** `nominatim.ts` (rede) e `exportar.ts` (arquivos e compartilhamento). São pequenos e não têm regra de negócio.
- **Estado e regras:** `VisitadosContext.tsx`.
- **Telas:** só juntam as peças e cuidam da apresentação.
- **Dados:** JSONs gerados por scripts em `scripts/`, que podem ser refeitos a qualquer momento.

**Problemas e armadilhas deste nível** (o "-99", a área ausente e a pasta do Expo Go aconteceram neste projeto; os outros são tratados de antemão no código) e o que ensinam:

| Sintoma | Causa | Lição |
| --- | --- | --- |
| França e Noruega sem código de 2 letras | O Natural Earth usa "-99" nelas | Tentar `ISO_A2` e depois `ISO_A2_EH`; o script imprime um resumo e acusa falhas |
| A área não existe no GeoJSON | O campo não vem no arquivo 1:50m | Calcular a partir da geometria e conferir com um valor conhecido (Brasil) |
| Uma linha inválida derrubava a importação inteira | Erro tratado no lugar errado | Validar linha a linha numa função pura e juntar os erros |
| A primeira coluna do CSV "sumia" | BOM do Excel no começo do arquivo | Remover o `﻿` antes de interpretar |
| "Not allowed to read file under given URL" | Arquivo fora das pastas do app no Expo Go | Gravar em `Paths.cache` antes de compartilhar |
| Pedidos recusados pela Nominatim | Muitos pedidos seguidos | `esperarVez()` com 1 pedido por segundo e `User-Agent` |

**Checklist de entrega do Ouro:** `npx tsc --noEmit` sem erros; `npm test` passando; `npx expo start` sem erros; teste manual no Expo Go de busca de cidade, importação do CSV de exemplo, estados por toque, relatório completo, compartilhar o relatório e exportar o CSV.

## 11. Além do Ouro e exercícios

Depois do Ouro, o app continuou crescendo em versões marcadas por tags. Cada uma é um bom ponto de partida para um trabalho extra:

| Tag | O que acrescenta | Conceito principal |
| --- | --- | --- |
| `v2` | Coleções de lugares: maravilhas, natureza, Sete Cumes e 1.273 Patrimônios da UNESCO, com "Já estive aqui" e a cidade descoberta pela coordenada | Generalizar: um mecanismo, vários JSONs; geocodificação reversa |
| `v3` | Lembranças com foto, linha do tempo por década, ouvir o relatório, botões A+/A- | `expo-image-picker`, `expo-speech`, estilos que dependem de preferência |
| `v4` | Álbum em PDF, Minha casa e extremos, capitais, museus com opção de 100, legenda e camadas no mapa | `expo-print`, SVG gerado por código, pastas permitidas no Expo Go |
| `main` (v5) | Pontos turísticos dos 195 países, temas do álbum, ícone próprio e configuração para gerar o APK | Dados do Wikidata via QLever, EAS Build |

Uma lição de dados que vale para todas: **TripAdvisor e o site da UNESCO não podem ser copiados para dentro do app**, pelos termos de uso. O projeto usa Natural Earth, IBGE e Wikidata, que são de domínio público, e registra a fonte de cada arquivo no README.

**Exercícios:**

1. Troque o indicador livre por **viagens por década**, usando o ano das cidades. Escreva o teste antes da função.
2. Na busca de cidade, mostre o **país** de cada resultado com a bandeira em emoji, a partir do `iso2`.
3. Faça a importação aceitar **ponto e vírgula** como separador, que é o padrão do Excel em português. (Dica: o `Papa.parse` tem a opção `delimiter`, e sem ela ele tenta adivinhar.)
4. Acrescente uma **oitava maravilha** ao JSON e confira que nenhum código precisou mudar. O que isso diz sobre a organização?
5. Mostre no relatório **a cidade visitada mais distante de Araras** com `haversine()`. Esse é o ponto de partida do "Minha casa" da `v4`.
6. Desafio: guarde as respostas da Nominatim num **cache** em memória (um `Map` do texto buscado para o resultado), para que buscar "Araras" duas vezes só faça um pedido. Discuta quando esse cache deveria expirar.
