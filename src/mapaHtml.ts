import mapa from './data/mapa.json';
import ufsMapa from './data/ufs-mapa.json';
import { COR } from './estilo';

// Página com Leaflet + tiles do OpenStreetMap + polígonos do Natural Earth.
// A página avisa o app com postMessage; o app chama window.pintar(paises, cidades, ufs, lugares) e window.modo('pais' | 'uf').
export const MAPA_HTML = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html, body, #mapa { margin: 0; height: 100%; }
  .leaflet-control-attribution { font-size: 14px; }
  .rotulo-uf { background: transparent; border: 0; box-shadow: none; font-weight: bold; font-size: 13px; }
</style>
</head><body><div id="mapa"></div><script>
  var mapa = L.map('mapa', { preferCanvas: true, worldCopyJump: true, minZoom: 1 }).setView([0, 0], 2);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(mapa);

  var visitados = {};
  function cor(iso) {
    return visitados[iso]
      ? { color: '#7F4A10', weight: 1, fillColor: '${COR.visitado}', fillOpacity: 0.7 }
      : { color: '#555', weight: 0.5, fillColor: '#FFFFFF', fillOpacity: 0.05 };
  }
  var modo = 'pais'; // 'pais' ou 'uf' (estados do Brasil)
  var camada = L.geoJSON(${JSON.stringify(mapa)}, {
    style: function (f) { return cor(f.properties.iso); },
    onEachFeature: function (f, layer) {
      layer.on('click', function () {
        if (modo !== 'pais') return;
        window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'toque', iso: f.properties.iso }));
      });
    }
  }).addTo(mapa);

  // Estados do Brasil (malha do IBGE), só aparecem no modo 'uf'.
  var ufsVisitadas = {};
  function corUF(sigla) {
    return ufsVisitadas[sigla]
      ? { color: '#274E13', weight: 1.5, fillColor: '#6AA84F', fillOpacity: 0.75 }
      : { color: '#274E13', weight: 1, fillColor: '#FFFFFF', fillOpacity: 0.3 };
  }
  var camadaUF = L.geoJSON(${JSON.stringify(ufsMapa)}, {
    style: function (f) { return corUF(f.properties.sigla); },
    onEachFeature: function (f, layer) {
      layer.bindTooltip(f.properties.sigla, { permanent: true, direction: 'center', className: 'rotulo-uf' });
      layer.on('click', function () {
        window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'toqueUF', sigla: f.properties.sigla }));
      });
    }
  });

  window.modo = function (m) {
    modo = m;
    if (m === 'uf') { camadaUF.addTo(mapa); mapa.fitBounds(camadaUF.getBounds()); }
    else { mapa.removeLayer(camadaUF); }
  };

  var marcadores = L.layerGroup().addTo(mapa);

  var marcadoresLugares = L.layerGroup().addTo(mapa);

  // lista = países visitados (ISO alfa-3); cidades e lugares = [{ nome, lat, lon }]; ufs = siglas visitadas
  window.pintar = function (lista, cidades, ufs, lugares) {
    marcadoresLugares.clearLayers();
    (lugares || []).forEach(function (l) {
      L.circleMarker([l.lat, l.lon], { radius: 9, color: '#FFFFFF', weight: 2, fillColor: '#8E24AA', fillOpacity: 1 })
        .bindTooltip(l.nome).addTo(marcadoresLugares);
    });
    ufsVisitadas = {};
    (ufs || []).forEach(function (s) { ufsVisitadas[s] = true; });
    camadaUF.setStyle(function (f) { return corUF(f.properties.sigla); });
    visitados = {};
    lista.forEach(function (iso) { visitados[iso] = true; });
    camada.setStyle(function (f) { return cor(f.properties.iso); });
    marcadores.clearLayers();
    (cidades || []).forEach(function (c) {
      L.circleMarker([c.lat, c.lon], { radius: 8, color: '#FFFFFF', weight: 2, fillColor: '${COR.principal}', fillOpacity: 1 })
        .bindTooltip(c.nome).addTo(marcadores);
    });
  };
  window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'pronto' }));
</script></body></html>`;
