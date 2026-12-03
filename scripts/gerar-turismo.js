// Gera src/data/colecoes/turismo.json: até 20 pontos turísticos por país (Wikidata, CC0).
//
// De onde vêm os dados: lugares do Wikidata de tipos que turistas visitam (museu, castelo,
// palácio, catedral, templo, parque nacional, cachoeira, monumento, sítio arqueológico, praça,
// ponte, torre, praia, jardim, fortaleza, ilha, montanha, lago, caverna...), com país (P17)
// e coordenada (P625). O serviço oficial (query.wikidata.org) estoura o tempo com esta
// consulta; o QLever (https://qlever.dev/wikidata), da Universidade de Freiburg, responde em
// segundos sobre os mesmos dados. Baixe em TSV (cabeçalho "Accept: text/tab-separated-values"):
//
//   PREFIX wd: <http://www.wikidata.org/entity/>  PREFIX wdt: <http://www.wikidata.org/prop/direct/>
//   PREFIX wikibase: <http://wikiba.se/ontology#>  PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
//   SELECT ?item ?tipo ?iso3 ?coord ?links ?pt ?en ?pais WHERE {
//     VALUES ?tipo { <os QIDs da tabela TIPOS abaixo, ex.: wd:Q33506 wd:Q23413 ...> }
//     ?item wdt:P31 ?tipo . ?item wikibase:sitelinks ?links . FILTER(?links >= 8)
//     ?item wdt:P17 ?pais . ?item wdt:P625 ?coord . OPTIONAL { ?pais wdt:P298 ?iso3 }
//     OPTIONAL { ?item rdfs:label ?pt . FILTER(LANG(?pt) = "pt") }
//     OPTIONAL { ?item rdfs:label ?en . FILTER(LANG(?en) = "en") } }
//
// "Mais importante" = em quantas Wikipédias de idiomas diferentes o lugar tem artigo
// (wikibase:sitelinks). É um critério objetivo e reproduzível de quão conhecido o lugar é.
//
// Uso: node scripts/gerar-turismo.js caminho/resultado.tsv
const fs = require('fs');
const path = require('path');

const POR_PAIS = 20; // máximo de lugares por país
const POR_TIPO = 5; // máximo do mesmo tipo por país (para variar: não só igrejas)
// Ilhas, lagos e montanhas grandes têm muitas Wikipédias (Kyushu, Okinawa...) mas são regiões,
// não pontos turísticos: limite menor para eles.
const LIMITE_TIPO = { ilha: 2, lago: 2, montanha: 3 };
// Países cujo item no Wikidata não traz o código ISO (P298).
const ISO_SEM_CODIGO = { Q55: 'NLD', Q29999: 'NLD' };
const TIPOS = {
  Q33506: 'museu', Q207694: 'museu de arte', Q23413: 'castelo', Q16560: 'palácio', Q57821: 'fortaleza',
  Q2977: 'catedral', Q16970: 'igreja', Q32815: 'mesquita', Q44539: 'templo', Q5393308: 'templo budista',
  Q46169: 'parque nacional', Q22698: 'parque', Q1107656: 'jardim', Q34038: 'cachoeira', Q40080: 'praia',
  Q23442: 'ilha', Q8502: 'montanha', Q23397: 'lago', Q35509: 'caverna', Q1440300: 'mirante',
  Q4989906: 'monumento', Q179700: 'estátua', Q839954: 'sítio arqueológico', Q1081138: 'local histórico',
  Q174782: 'praça', Q12280: 'ponte', Q12518: 'torre', Q24354: 'teatro', Q811979: 'construção', Q570116: 'atração turística',
};

// Lê uma célula do TSV do QLever: <http://.../Q123> -> "Q123"; "texto"@pt -> texto.
const qid = (v) => v.replace(/[<>]/g, '').split('/').pop();
const texto = (v) => {
  if (!v) return undefined;
  const m = v.match(/^"(.*)"(@[\w-]+)?$/s);
  return m ? m[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\') : v;
};
const linhas = fs
  .readFileSync(process.argv[2], 'utf8')
  .split('\n')
  .slice(1) // cabeçalho
  .filter((l) => l.trim())
  .map((l) => {
    const [item, tipo, iso3, coord, links, pt, en, pais] = l.split('\t');
    const iso = texto(iso3) || ISO_SEM_CODIGO[qid(pais ?? '')];
    return { item: qid(item), tipo: TIPOS[qid(tipo)], iso3: iso, coord, links: Number(links), pt: texto(pt), en: texto(en) };
  });

const paises = require('../src/data/paises.json');
const nomePais = new Map(paises.map((p) => [p.iso, p.nome]));
const r = (n) => Math.round(Number(n) * 1000) / 1000;

// Um lugar pode vir várias vezes (vários tipos ou coordenadas): fica a primeira linha de cada
// lugar EM CADA PAÍS. Assim um lugar de fronteira (Cataratas do Iguaçu) aparece nos dois países.
const porItem = new Map();
for (const l of linhas) {
  if (!nomePais.has(l.iso3) || !l.tipo) continue;
  const m = l.coord.match(/point\(([-\d.eE]+) ([-\d.eE]+)\)/i);
  const nome = l.pt ?? l.en;
  if (!m || !nome || /^Q\d+$/.test(nome)) continue;
  const chave = `${l.item}-${l.iso3}`; // id único na coleção
  if (!porItem.has(chave)) porItem.set(chave, { qid: chave, nome, tipo: l.tipo, iso3: l.iso3, lat: r(m[2]), lon: r(m[1]), links: l.links });
}

const porPais = new Map();
for (const it of porItem.values()) porPais.set(it.iso3, [...(porPais.get(it.iso3) ?? []), it]);

const itens = [];
for (const [iso3, lista] of porPais) {
  lista.sort((a, b) => b.links - a.links); // mais conhecidos primeiro
  const tipos = {};
  const escolhidos = [];
  for (const it of lista) {
    if (escolhidos.length >= POR_PAIS) break;
    if ((tipos[it.tipo] ?? 0) >= (LIMITE_TIPO[it.tipo] ?? POR_TIPO)) continue;
    tipos[it.tipo] = (tipos[it.tipo] ?? 0) + 1;
    escolhidos.push(it);
  }
  for (const it of escolhidos) {
    itens.push({ id: it.qid, nome: it.nome, local: `${nomePais.get(iso3)} – ${it.tipo}`, lat: it.lat, lon: it.lon, paises: [iso3] });
  }
}
// Ordem da lista: por país, e dentro do país, do mais conhecido para o menos.
const ordem = new Map(itens.map((it, i) => [it.id, i]));
itens.sort((a, b) => nomePais.get(a.paises[0]).localeCompare(nomePais.get(b.paises[0]), 'pt') || ordem.get(a.id) - ordem.get(b.id));

const colecao = {
  id: 'turismo',
  titulo: 'Pontos turísticos',
  icone: '📸',
  cor: '#17BECF', // cor do marcador no mapa
  descricao: `Até ${POR_PAIS} lugares mais conhecidos de cada país. Procure pelo nome do país. Conta quando você marca o lugar ou tem uma cidade a até 3 km dele.`,
  fonte: 'Wikidata (CC0); ordem pelo número de Wikipédias com artigo sobre o lugar',
  raioKm: 3,
  itens,
};
const saida = path.join(__dirname, '..', 'src', 'data', 'colecoes', 'turismo.json');
fs.writeFileSync(saida, JSON.stringify(colecao));

const base = paises.filter((p) => p.base195).map((p) => p.iso);
const qtd = base.map((iso) => itens.filter((i) => i.paises[0] === iso).length);
console.log(itens.length, 'lugares |', Math.round(fs.statSync(saida).size / 1024), 'KB');
console.log('países da base com 15+ lugares:', qtd.filter((n) => n >= 15).length, '| com 1 a 14:', qtd.filter((n) => n > 0 && n < 15).length, '| sem nenhum:', base.filter((_, i) => !qtd[i]).join(' ') || 'nenhum');
