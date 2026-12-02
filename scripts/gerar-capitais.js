// Gera src/data/colecoes/capitais.json com as capitais dos 195 países (Wikidata, CC0).
// 1) Rode em https://query.wikidata.org/ e baixe o resultado em JSON:
//
// SELECT ?iso3 ?cap ?pt ?en ?coord WHERE {
//   ?pais wdt:P298 ?iso3; wdt:P36 ?cap. ?cap wdt:P625 ?coord.
//   OPTIONAL{?cap rdfs:label ?pt FILTER(lang(?pt)="pt")} OPTIONAL{?cap rdfs:label ?en FILTER(lang(?en)="en")}
//   FILTER NOT EXISTS { ?pais p:P36 ?st. ?st ps:P36 ?cap; pq:P582 ?fim }   # ignora capitais antigas
// }
//
// 2) node scripts/gerar-capitais.js caminho/resultado.json
const fs = require('fs');
const path = require('path');

const paises = require('../src/data/paises.json').filter((p) => p.base195);
const base = new Set(paises.map((p) => p.iso));
const nomePais = new Map(paises.map((p) => [p.iso, p.nome]));
const linhas = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).results.bindings;
const r = (n) => Math.round(Number(n) * 1000) / 1000;

// A Indonésia está mudando a capital para Nusantara; no Wikidata a situação fica sem capital "atual".
const COMPLEMENTO = [{ iso3: 'IDN', qid: 'Q3630', nome: 'Jacarta', lat: -6.175, lon: 106.828 }];

// Nomes que vieram sem rótulo na consulta.
const NOMES = { Q585: 'Oslo' };

const porChave = new Map();
for (const l of linhas) {
  const iso3 = l.iso3.value;
  if (!base.has(iso3)) continue;
  const m = l.coord.value.match(/Point\(([-\d.eE]+) ([-\d.eE]+)\)/);
  if (!m) continue;
  const qid = l.cap.value.split('/').pop();
  const id = `${iso3}-${qid}`;
  if (porChave.has(id)) continue; // a mesma capital pode vir com mais de uma coordenada
  porChave.set(id, { iso3, qid, nome: l.pt?.value ?? l.en?.value ?? NOMES[qid] ?? qid, lat: r(m[2]), lon: r(m[1]) });
}
for (const c of COMPLEMENTO) if (![...porChave.values()].some((x) => x.iso3 === c.iso3)) porChave.set(`${c.iso3}-${c.qid}`, c);

const itens = [...porChave.entries()]
  .map(([id, c]) => ({ id, nome: c.nome, local: nomePais.get(c.iso3), cidade: c.nome, lat: c.lat, lon: c.lon, paises: [c.iso3] }))
  .sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));

const semCapital = [...base].filter((iso) => !itens.some((i) => i.paises[0] === iso));
const colecao = {
  id: 'capitais',
  titulo: 'Capitais',
  icone: '🏙️',
  cor: '#6A3D9A', // cor do marcador no mapa
  descricao: 'As capitais dos 195 países (alguns têm mais de uma, como Bolívia e África do Sul). Conta quando você marca a capital ou tem uma cidade a até 20 km.',
  fonte: 'Wikidata (CC0), propriedade P36 – capital',
  raioKm: 20,
  itens,
};
const saida = path.join(__dirname, '..', 'src', 'data', 'colecoes', 'capitais.json');
fs.writeFileSync(saida, JSON.stringify(colecao, null, 1));
console.log(itens.length, 'capitais |', 'países sem capital:', semCapital, '|', Math.round(fs.statSync(saida).size / 1024), 'KB');
