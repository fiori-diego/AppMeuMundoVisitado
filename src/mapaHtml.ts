import mapa from './data/mapa.json';
import { COR } from './estilo';

// Página com Leaflet + tiles do OpenStreetMap + polígonos do Natural Earth.
// A página avisa o app com postMessage e o app chama window.pintar(paises, cidades) para colorir.
export const MAPA_HTML = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html, body, #mapa { margin: 0; height: 100%; }
  .leaflet-control-attribution { font-size: 14px; }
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
  var camada = L.geoJSON(${JSON.stringify(mapa)}, {
    style: function (f) { return cor(f.properties.iso); },
    onEachFeature: function (f, layer) {
      layer.on('click', function () {
        window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'toque', iso: f.properties.iso }));
      });
    }
  }).addTo(mapa);

  var marcadores = L.layerGroup().addTo(mapa);

  // lista = países visitados (ISO alfa-3); cidades = [{ nome, lat, lon }]
  window.pintar = function (lista, cidades) {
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
