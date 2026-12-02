// Gera src/data/paises.json (atributos) e src/data/mapa.json (polígonos simplificados)
// a partir do GeoJSON do Natural Earth 1:50m.
// Uso: node scripts/gerar-dados.js caminho/ne_50m_admin_0_countries.geojson
const fs = require('fs');
const path = require('path');

const entrada = process.argv[2];
const base195 = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'base195.json'), 'utf8')));
const ne = JSON.parse(fs.readFileSync(entrada, 'utf8'));

const valido = (c) => c && c !== '-99';
function continenteDe(p) {
  if (p.CONTINENT !== 'Seven seas (open ocean)') return p.CONTINENT;
  if (p.REGION_UN !== 'Americas') return p.REGION_UN; // ex.: Maldivas -> Asia
  return p.SUBREGION === 'South America' ? 'South America' : 'North America';
}
const r = (n) => Math.round(n * 100) / 100; // 2 casas (~1 km): arquivo bem menor
function anel(a) {
  const out = [];
  for (const [x, y] of a) {
    const pt = [r(x), r(y)];
    const u = out[out.length - 1];
    if (!u || u[0] !== pt[0] || u[1] !== pt[1]) out.push(pt);
  }
  return out.length >= 4 ? out : null;
}
const poligono = (p) => { const rs = p.map(anel); return rs[0] ? rs.filter(Boolean) : null; };

const paises = [];
const features = [];
const vistos = new Set();
for (const f of ne.features) {
  const p = f.properties;
  let iso = [p.ISO_A3, p.ISO_A3_EH, p.ADM0_A3].find(valido);
  if (vistos.has(iso)) iso = p.ADM0_A3; // ex.: territórios australianos com ISO_A3 = AUS
  if (vistos.has(iso)) { console.warn('ISO duplicado:', iso, p.NAME); continue; }
  vistos.add(iso);
  const nome = p.NAME_PT || p.NAME;
  paises.push({ iso, nome, continente: continenteDe(p), populacao: p.POP_EST, base195: base195.has(iso) });
  const g = f.geometry;
  let geometry;
  if (g.type === 'Polygon') geometry = { type: 'Polygon', coordinates: poligono(g.coordinates) };
  else geometry = { type: 'MultiPolygon', coordinates: g.coordinates.map(poligono).filter(Boolean) };
  features.push({ type: 'Feature', properties: { iso, nome }, geometry });
}
paises.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));

const faltando = [...base195].filter((i) => !vistos.has(i));
const porCont = {};
for (const p of paises.filter((p) => p.base195)) porCont[p.continente] = (porCont[p.continente] || 0) + 1;
console.log('feições:', features.length, '| base195 encontrados:', paises.filter((p) => p.base195).length, '| faltando:', faltando);
console.log('por continente:', porCont);

const dir = path.join(__dirname, '..', 'src', 'data');
fs.writeFileSync(path.join(dir, 'paises.json'), JSON.stringify(paises, null, 1));
fs.writeFileSync(path.join(dir, 'mapa.json'), JSON.stringify({ type: 'FeatureCollection', features }));
for (const a of ['paises.json', 'mapa.json']) console.log(a, Math.round(fs.statSync(path.join(dir, a)).size / 1024), 'KB');
