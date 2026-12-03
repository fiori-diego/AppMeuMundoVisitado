import { describe, expect, it } from '@jest/globals';
import { albumHtml, escaparHtml, mapaSvg, TEMAS_ALBUM } from '../../album';
import paises from '../../data/paises.json';
import { calcularRelatorio } from '../../relatorio';
import { Pais } from '../../types';

const geo = {
  features: [
    { properties: { iso: 'BRA' }, geometry: { type: 'Polygon', coordinates: [[[-60, -10], [-40, -10], [-40, -20], [-60, -10]]] } },
    { properties: { iso: 'PRT' }, geometry: { type: 'MultiPolygon', coordinates: [[[[-9, 40], [-8, 40], [-8, 41], [-9, 40]]]] } },
  ],
};

describe('álbum em PDF', () => {
  it('escapa HTML digitado pela pessoa', () => {
    expect(escaparHtml('<b>Lua & mel</b> "1975"')).toBe('&lt;b&gt;Lua &amp; mel&lt;/b&gt; &quot;1975&quot;');
  });

  it('desenha o mapa com os visitados em laranja', () => {
    const svg = mapaSvg(geo, ['BRA'], 360); // 1 px por grau
    expect(svg).toContain('viewBox="0 0 360 150"');
    expect(svg).toContain('<path d="M120,100L140,100L140,110L120,100Z" fill="#E69138"/>'); // Brasil
    expect(svg).toContain('fill="#E5E5E5"'); // Portugal, não visitado
  });

  it('monta o HTML com números, linha do tempo e fotos', () => {
    const r = calcularRelatorio(paises as Pais[], ['BRA', 'PRT'], [], []);
    const html = albumHtml({
      relatorio: r,
      mapa: '<svg/>',
      data: '2 de dezembro de 2026',
      decadas: [{ decada: 1970, rotulo: 'Anos 70', itens: [{ alvo: 'pais:PRT', titulo: 'Portugal', ano: 1975, texto: 'Lua <de> mel' }] }],
      fotos: { 'pais:PRT': 'data:image/jpeg;base64,AAA' },
    });
    expect(html).toContain('Conheço <b>2</b> dos 195 países do mundo (1,0%).');
    expect(html).toContain('<h3>Anos 70</h3>');
    expect(html).toContain('"Lua &lt;de&gt; mel"');
    expect(html).toContain('<img src="data:image/jpeg;base64,AAA"/>');
  });

  it('cada tema muda as cores do mapa e do texto', () => {
    const r = calcularRelatorio(paises as Pais[], ['BRA'], [], []);
    const ids = TEMAS_ALBUM.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length); // ids únicos
    for (const tema of TEMAS_ALBUM) {
      expect(mapaSvg(geo, ['BRA'], 360, tema)).toContain(`fill="${tema.visitado}"`);
      const html = albumHtml({ relatorio: r, mapa: '', data: 'hoje', decadas: [], fotos: {}, tema });
      expect(html).toContain(`font-family: ${tema.fonte}`);
      expect(html).toContain(`background: ${tema.fundo}`);
    }
  });
});
