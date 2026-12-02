import { Pais, ResumoContinente, ResumoMundo } from './types';

/** Nomes dos continentes do Natural Earth em português. */
export const CONTINENTES_PT: Record<string, string> = {
  Africa: 'África',
  'North America': 'América do Norte',
  'South America': 'América do Sul',
  Asia: 'Ásia',
  Europe: 'Europa',
  Oceania: 'Oceania',
};

/** parte ÷ total × 100, com 1 casa decimal. Total zero devolve 0. */
export function percentual(parte: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((parte / total) * 1000) / 10;
}

/** "7,2%" */
export function formatarPercentual(valor: number): string {
  return valor.toFixed(1).replace('.', ',') + '%';
}

/** % de países do mundo: visitados da base ÷ tamanho da base (195) × 100. */
export function resumoMundo(paises: Pais[], visitados: string[]): ResumoMundo {
  const marcados = new Set(visitados);
  const base = paises.filter((p) => p.base195);
  const v = base.filter((p) => marcados.has(p.iso)).length;
  return { visitados: v, base: base.length, percentual: percentual(v, base.length) };
}

/** % por continente: visitados no continente ÷ países da base no continente × 100. */
export function resumoPorContinente(paises: Pais[], visitados: string[]): ResumoContinente[] {
  const marcados = new Set(visitados);
  const grupos = new Map<string, { visitados: number; base: number }>();
  for (const p of paises) {
    if (!p.base195) continue;
    const g = grupos.get(p.continente) ?? { visitados: 0, base: 0 };
    g.base++;
    if (marcados.has(p.iso)) g.visitados++;
    grupos.set(p.continente, g);
  }
  return [...grupos.entries()]
    .map(([c, g]) => ({
      continente: CONTINENTES_PT[c] ?? c,
      visitados: g.visitados,
      base: g.base,
      percentual: percentual(g.visitados, g.base),
    }))
    .sort((a, b) => a.continente.localeCompare(b.continente, 'pt'));
}

/** Liga/desliga um país na lista de visitados (sem alterar a lista original). */
export function alternarVisitado(visitados: string[], iso: string): string[] {
  return visitados.includes(iso) ? visitados.filter((i) => i !== iso) : [...visitados, iso];
}
