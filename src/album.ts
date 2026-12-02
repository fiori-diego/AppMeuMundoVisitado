import { Relatorio } from './relatorio';
import { formatarNumero, formatarPercentual as pct } from './stats';
import { Decada } from './types';

/** Evita que frases digitadas pela pessoa (ex.: "<b>") quebrem o HTML do álbum. */
export function escaparHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

interface Geo {
  features: { properties: { iso: string }; geometry: { type: string; coordinates: unknown } }[];
}

/**
 * Desenha o mapa-múndi em SVG (projeção equirretangular: x = longitude, y = latitude),
 * com os países visitados em laranja. Não usa tiles: só os polígonos do Natural Earth.
 * Corta abaixo de 60° S (Antártida) para o mapa ficar maior na página.
 */
export function mapaSvg(geo: Geo, visitados: string[], largura = 1000): string {
  const marcados = new Set(visitados);
  const escala = largura / 360;
  const altura = Math.round(150 * escala); // de 90° N a 60° S
  const ponto = ([lon, lat]: number[]) => [Math.round((lon + 180) * escala), Math.round((90 - lat) * escala)];
  const anel = (pontos: number[][]) => {
    const p: number[][] = [];
    for (const xy of pontos.map(ponto)) {
      const u = p[p.length - 1];
      if (!u || u[0] !== xy[0] || u[1] !== xy[1]) p.push(xy);
    }
    return p.length < 3 ? '' : 'M' + p.map((xy) => xy.join(',')).join('L') + 'Z';
  };
  const caminhos = geo.features.map((f) => {
    const g = f.geometry;
    const poligonos = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates) as number[][][][];
    const d = poligonos.flatMap((pol) => pol.map(anel)).join('');
    if (!d) return '';
    const cor = marcados.has(f.properties.iso) ? '#E69138' : '#E5E5E5';
    return `<path d="${d}" fill="${cor}"/>`;
  });
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}" width="100%">` +
    `<rect width="${largura}" height="${altura}" fill="#DCEBF7"/>` +
    `<g stroke="#FFFFFF" stroke-width="0.4" fill-rule="evenodd">${caminhos.join('')}</g></svg>`
  );
}

export interface DadosAlbum {
  relatorio: Relatorio;
  mapa: string; // SVG de mapaSvg()
  decadas: Decada[];
  fotos: Record<string, string>; // alvo -> imagem em data URI (base64)
  data: string; // data de geração, ex.: "2 de dezembro de 2026"
}

/** Monta o HTML do álbum, que o expo-print transforma em PDF. Letras grandes, como no app. */
export function albumHtml({ relatorio: r, mapa, decadas, fotos, data }: DadosAlbum): string {
  const e = escaparHtml;
  const linha = (rotulo: string, valor: string) => `<tr><td>${e(rotulo)}</td><td class="num">${e(valor)}</td></tr>`;
  const viagens = decadas
    .map(
      (d) =>
        `<h3>${e(d.rotulo)}</h3>` +
        d.itens
          .map(
            (i) =>
              `<div class="viagem"><b>${i.ano} – ${e(i.titulo)}</b>` +
              (i.texto ? `<p><i>"${e(i.texto)}"</i></p>` : '') +
              (fotos[i.alvo] ? `<img src="${fotos[i.alvo]}"/>` : '') +
              '</div>',
          )
          .join(''),
    )
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body { font-family: sans-serif; font-size: 18pt; color: #1A1A1A; margin: 24px; }
    h1 { font-size: 30pt; margin: 0; } h2 { font-size: 22pt; margin-top: 28px; border-bottom: 3px solid #E69138; }
    h3 { font-size: 20pt; color: #0B5394; } .pequeno { font-size: 13pt; color: #555; }
    table { width: 100%; border-collapse: collapse; } td { padding: 6px 4px; border-bottom: 1px solid #DDD; }
    .num { text-align: right; font-weight: bold; } .destaque { font-size: 22pt; }
    .viagem { page-break-inside: avoid; margin-bottom: 18px; } .viagem img { max-width: 100%; max-height: 380px; border-radius: 8px; }
  </style></head><body>
    <h1>🌍 Meu Mundo Visitado</h1>
    <p class="pequeno">Álbum de viagens – ${e(data)}</p>
    ${mapa}
    <p class="destaque">Conheço <b>${r.mundo.visitados}</b> dos ${r.mundo.base} países do mundo (${pct(r.mundo.percentual)}).</p>
    <p>Esses países somam ${pct(r.territorio.percentual)} das terras do mundo e lá vivem ${pct(r.populacao.percentual)} das pessoas.
       No Brasil, estive em ${r.ufs.visitados} dos ${r.ufs.base} estados.</p>
    ${r.casa?.maisLonge ? `<p>Partindo de ${e(r.casa.casa.nome)}, a viagem mais longe foi <b>${e(r.casa.maisLonge.cidade.nome)}</b>, a ${formatarNumero(r.casa.maisLonge.km)} km. Somando ida e volta: ${formatarNumero(r.casa.totalKm)} km.</p>` : ''}

    <h2>Por continente</h2>
    <table>${r.continentes.map((c) => linha(c.continente, `${c.visitados} de ${c.base} (${pct(c.percentual)})`)).join('')}</table>

    <h2>Coleções</h2>
    <table>
      ${linha('Berços da civilização', `${r.bercos.visitados} de ${r.bercos.base}`)}
      ${r.colecoes.map((c) => linha(`${c.icone} ${c.titulo}`, `${c.visitados} de ${c.base}`)).join('')}
    </table>

    ${r.extremos ? `<h2>Extremos</h2><table>
      ${linha('Mais ao norte', r.extremos.norte.nome)}${linha('Mais ao sul', r.extremos.sul.nome)}
      ${linha('Mais a leste', r.extremos.leste.nome)}${linha('Mais a oeste', r.extremos.oeste.nome)}</table>` : ''}

    ${viagens ? `<h2>Minhas viagens no tempo</h2>${viagens}` : ''}

    <p class="pequeno" style="margin-top: 32px">Base: ${r.mundo.base} países (193 da ONU + Vaticano e Palestina).
      Mapa: Natural Earth (domínio público). Gerado pelo app Meu Mundo Visitado.</p>
  </body></html>`;
}
