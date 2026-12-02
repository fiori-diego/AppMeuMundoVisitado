import mapa from './data/mapa.json';
import ufsMapa from './data/ufs-mapa.json';
import { COLECOES } from './colecoes';
import { COR } from './estilo';

const COR_CIDADE = '#1F3A93';
// Só o que o mapa precisa de cada coleção: id, nome, emoji e cor.
const CAMADAS_COLECOES = COLECOES.map((c) => ({ id: c.id, titulo: c.titulo, icone: c.icone, cor: c.cor }));

// Página com Leaflet + tiles do OpenStreetMap + polígonos do Natural Earth.
// A página avisa o app com postMessage; o app chama window.pintar(paises, cidades, ufs, lugares) e window.modo('pais' | 'uf').
// No canto do mapa, o painel "Legenda" mostra as cores e liga/desliga as camadas (cidades e cada coleção).
export const MAPA_HTML = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html, body, #mapa { margin: 0; height: 100%; }
  .leaflet-control-attribution { font-size: 14px; }
  .rotulo-uf { background: transparent; border: 0; box-shadow: none; font-weight: bold; font-size: 13px; }
  .pino { width: 28px; height: 28px; border-radius: 50%; border: 2px solid #FFF; box-shadow: 0 0 3px rgba(0,0,0,0.6);
          display: flex; align-items: center; justify-content: center; font-size: 15px; }
  .legenda { background: #FFF; border-radius: 8px; box-shadow: 0 1px 5px rgba(0,0,0,0.4); font: 17px sans-serif;
             max-height: 60vh; overflow-y: auto; }
  .botao-legenda { min-height: 48px; min-width: 48px; padding: 8px 14px; border: 0; background: #FFF;
                   font-size: 17px; font-weight: bold; color: ${COR.principal}; }
  .linha { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 14px; }
  .linha input { width: 26px; height: 26px; margin: 0; }
  .bola { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #FFF; box-shadow: 0 0 2px rgba(0,0,0,0.6);
          display: inline-flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .quadrado { width: 24px; height: 24px; border-radius: 4px; border: 1px solid #555; flex-shrink: 0; }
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
    desenharLegenda(); // a linha "Estados visitados" só aparece no modo estados
  };

  // Camadas de marcadores: cidades + uma por coleção (cor e emoji vêm dos JSONs das coleções).
  var CAMADAS = [{ id: 'cidades', titulo: 'Cidades', icone: '', cor: '${COR_CIDADE}' }].concat(${JSON.stringify(CAMADAS_COLECOES)});
  var grupos = {};  // id -> L.layerGroup
  var quantos = {}; // id -> quantos marcadores a camada tem
  var ocultas = {}; // id -> true se a pessoa desligou a camada na legenda
  CAMADAS.forEach(function (c) { grupos[c.id] = L.layerGroup().addTo(mapa); });

  // Marcador de lugar: bolinha com a cor da coleção e o emoji dentro (não depende só da cor).
  function pino(c) {
    return L.divIcon({ className: '', iconSize: [32, 32], iconAnchor: [16, 16],
      html: '<div class="pino" style="background:' + c.cor + '">' + c.icone + '</div>' });
  }

  // Legenda e camadas: um painel que abre e fecha com um toque, com uma caixinha por camada.
  var legendaAberta = false;
  var Legenda = L.Control.extend({
    options: { position: 'bottomleft' },
    onAdd: function () {
      var div = L.DomUtil.create('div', 'legenda');
      L.DomEvent.disableClickPropagation(div); // tocar na legenda não marca país
      L.DomEvent.disableScrollPropagation(div);
      this._div = div;
      return div;
    }
  });
  var legenda = new Legenda().addTo(mapa);

  function desenharLegenda() {
    var html = '<button class="botao-legenda">' + (legendaAberta ? '✖ Fechar' : '🗂️ Legenda') + '</button>';
    if (legendaAberta) {
      html += '<div class="linha"><span class="quadrado" style="background:${COR.visitado}"></span>Países visitados</div>';
      if (modo === 'uf') html += '<div class="linha"><span class="quadrado" style="background:#6AA84F"></span>Estados visitados</div>';
      CAMADAS.forEach(function (c) {
        if (!quantos[c.id]) return; // só mostra o que existe no mapa da pessoa
        html += '<label class="linha"><input type="checkbox" data-camada="' + c.id + '"' + (ocultas[c.id] ? '' : ' checked') + '>' +
          '<span class="bola" style="background:' + c.cor + '">' + c.icone + '</span>' + c.titulo + ' (' + quantos[c.id] + ')</label>';
      });
    }
    var div = legenda._div;
    div.innerHTML = html;
    div.querySelector('.botao-legenda').onclick = function () { legendaAberta = !legendaAberta; desenharLegenda(); };
    div.querySelectorAll('input[data-camada]').forEach(function (caixa) {
      caixa.onchange = function () {
        var id = caixa.getAttribute('data-camada');
        ocultas[id] = !caixa.checked;
        aplicarVisibilidade();
      };
    });
  }

  function aplicarVisibilidade() {
    CAMADAS.forEach(function (c) {
      if (ocultas[c.id]) mapa.removeLayer(grupos[c.id]);
      else grupos[c.id].addTo(mapa);
    });
  }

  // lista = países visitados (ISO alfa-3); cidades = [{ nome, lat, lon }];
  // ufs = siglas visitadas; lugares = [{ nome, lat, lon, colecao }]
  window.pintar = function (lista, cidades, ufs, lugares) {
    ufsVisitadas = {};
    (ufs || []).forEach(function (s) { ufsVisitadas[s] = true; });
    camadaUF.setStyle(function (f) { return corUF(f.properties.sigla); });
    visitados = {};
    lista.forEach(function (iso) { visitados[iso] = true; });
    camada.setStyle(function (f) { return cor(f.properties.iso); });

    CAMADAS.forEach(function (c) { grupos[c.id].clearLayers(); quantos[c.id] = 0; });
    (cidades || []).forEach(function (c) {
      L.circleMarker([c.lat, c.lon], { radius: 8, color: '#FFFFFF', weight: 2, fillColor: '${COR_CIDADE}', fillOpacity: 1 })
        .bindTooltip(c.nome).addTo(grupos.cidades);
      quantos.cidades++;
    });
    (lugares || []).forEach(function (l) {
      var c = CAMADAS.filter(function (x) { return x.id === l.colecao; })[0];
      if (!c) return;
      L.marker([l.lat, l.lon], { icon: pino(c) }).bindTooltip(l.nome).addTo(grupos[c.id]);
      quantos[c.id]++;
    });
    aplicarVisibilidade();
    desenharLegenda();
  };
  window.ReactNativeWebView.postMessage(JSON.stringify({ tipo: 'pronto' }));
</script></body></html>`;
