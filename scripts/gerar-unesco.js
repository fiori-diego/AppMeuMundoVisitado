// Gera src/data/colecoes/unesco.json com os Patrimônios Mundiais da UNESCO a partir do Wikidata (CC0).
// 1) Rode esta consulta em https://query.wikidata.org/ e baixe o resultado em JSON:
//
// SELECT ?item ?id ?coord ?partcoord ?pt ?en ?iso3 WHERE {
//   ?item wdt:P757 ?id. FILTER(REGEX(?id, "^[0-9]+(bis|ter|quater|quinquies|sexies|rev)?$"))
//   OPTIONAL{?item wdt:P625 ?coord} OPTIONAL{?item wdt:P527/wdt:P625 ?partcoord}
//   OPTIONAL{?item wdt:P17/wdt:P298 ?iso3}
//   OPTIONAL{?item rdfs:label ?pt FILTER(lang(?pt)="pt")} OPTIONAL{?item rdfs:label ?en FILTER(lang(?en)="en")}
// }
//
// 2) node scripts/gerar-unesco.js caminho/resultado.json
const fs = require('fs');
const path = require('path');

// Números que não estão mais na lista (retirados, como Dresden e Liverpool, ou fundidos a outro sítio).
const FORA_DA_LISTA = new Set(['133', '161', '654', '790', '1150', '1156']);

const linhas = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).results.bindings;
const conhecidos = new Set(require('../src/data/paises.json').map((p) => p.iso));
const ponto = (wkt) => wkt && wkt.match(/Point\(([-\d.eE]+) ([-\d.eE]+)\)/); // "Point(lon lat)"
const r = (n) => Math.round(Number(n) * 1000) / 1000;

const porId = new Map();
for (const l of linhas) {
  const id = l.id.value.match(/^\d+/)[0]; // "1133bis" -> "1133"
  if (FORA_DA_LISTA.has(id)) continue;
  const s = porId.get(id) ?? { id, candidatos: new Map(), paises: new Set() };
  const c = s.candidatos.get(l.item.value) ?? { exato: l.id.value === id };
  c.pt ??= l.pt?.value;
  c.en ??= l.en?.value;
  c.coord ??= ponto(l.coord?.value);
  c.parte ??= ponto(l.partcoord?.value);
  s.candidatos.set(l.item.value, c);
  if (l.iso3 && conhecidos.has(l.iso3.value)) s.paises.add(l.iso3.value);
  porId.set(id, s);
}

const itens = [];
for (const s of porId.values()) {
  // Prefere o item com o número exato, nome em português e coordenada própria.
  const nota = (c) => (c.exato ? 4 : 0) + (c.pt ? 2 : 0) + (c.coord ? 1 : 0);
  const c = [...s.candidatos.values()].sort((a, b) => nota(b) - nota(a))[0];
  const xy = c.coord ?? c.parte ?? [...s.candidatos.values()].map((x) => x.coord ?? x.parte).find(Boolean);
  if (!xy) { console.warn('sem coordenada:', s.id); continue; }
  // Sítios dos Países Baixos vêm com o país "Reino dos Países Baixos", que não tem código ISO no Wikidata.
  const [lat, lon] = [Number(xy[2]), Number(xy[1])];
  if (!s.paises.size && lat > 50.7 && lat < 53.6 && lon > 3.3 && lon < 7.3) s.paises.add('NLD');
  if (!s.paises.size) console.warn('sem país:', s.id, c.pt ?? c.en);
  itens.push({ id: s.id, nome: c.pt ?? c.en ?? `Sítio ${s.id}`, lat: r(xy[2]), lon: r(xy[1]), paises: [...s.paises].sort() });
}
itens.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));

const colecao = {
  id: 'unesco',
  titulo: 'Patrimônios da UNESCO',
  icone: '🏛️',
  cor: '#0072B2', // cor do marcador no mapa
  descricao: 'Patrimônios Mundiais da UNESCO. Conta quando você marca o lugar ou tem uma cidade a até 10 km dele.',
  fonte: 'Wikidata (CC0), propriedade P757 – World Heritage Site ID',
  raioKm: 10,
  itens,
};
const saida = path.join(__dirname, '..', 'src', 'data', 'colecoes', 'unesco.json');
fs.writeFileSync(saida, JSON.stringify(colecao));
console.log(itens.length, 'sítios |', itens.filter((i) => !i.paises.length).length, 'sem país |', Math.round(fs.statSync(saida).size / 1024), 'KB');
