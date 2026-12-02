// Gera src/data/ufs-mapa.json (polígonos das 27 UFs) a partir da malha do IBGE.
// Baixe a malha em:
// https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima&intrarregiao=UF
// Uso: node scripts/gerar-ufs.js caminho/ufs.geojson
const fs = require('fs');
const path = require('path');

const ibge = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ufs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'ufs.json'), 'utf8'));
const porCodigo = new Map(ufs.map((u) => [u.codigo, u]));
const r = (n) => Math.round(n * 1000) / 1000;
const arredondar = (c) => (typeof c[0] === 'number' ? [r(c[0]), r(c[1])] : c.map(arredondar));

const features = ibge.features.map((f) => {
  const uf = porCodigo.get(String(f.properties.codarea));
  if (!uf) throw new Error('Código de UF desconhecido: ' + f.properties.codarea);
  return { type: 'Feature', properties: { sigla: uf.sigla, nome: uf.nome }, geometry: { type: f.geometry.type, coordinates: arredondar(f.geometry.coordinates) } };
});
const saida = path.join(__dirname, '..', 'src', 'data', 'ufs-mapa.json');
fs.writeFileSync(saida, JSON.stringify({ type: 'FeatureCollection', features }));
console.log(features.length, 'UFs |', Math.round(fs.statSync(saida).size / 1024), 'KB');
