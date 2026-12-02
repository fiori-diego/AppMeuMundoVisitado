import {
  Berco,
  Cidade,
  Maravilha,
  Pais,
  Resumo,
  ResumoContinente,
  ResumoHemisferios,
  ResumoLista,
  ResumoUFs,
  UF,
} from './types';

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
export function resumoMundo(paises: Pais[], visitados: string[]): Resumo {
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

/**
 * Soma um campo (área ou população) dos países visitados da base ÷ soma do campo
 * em todos os países da base × 100. Aqui "visitados" e "base" são somas, não contagens.
 */
export function resumoSoma(paises: Pais[], visitados: string[], campo: 'area' | 'populacao'): Resumo {
  const marcados = new Set(visitados);
  let v = 0;
  let total = 0;
  for (const p of paises) {
    if (!p.base195) continue;
    total += p[campo];
    if (marcados.has(p.iso)) v += p[campo];
  }
  return { visitados: v, base: total, percentual: percentual(v, total) };
}

/** UFs que contam como visitadas: marcadas por toque ou com ao menos uma cidade do Brasil. */
export function ufsVisitadas(cidades: Cidade[], ufsMarcadas: string[] = []): string[] {
  const deCidades = cidades.filter((c) => c.paisIso === 'BRA' && c.uf).map((c) => c.uf as string);
  return [...new Set([...ufsMarcadas, ...deCidades])];
}

/** % dos estados do Brasil: UFs visitadas (por toque ou por cidade) ÷ 27 × 100, e quais faltam. */
export function resumoUFs(cidades: Cidade[], ufs: UF[], ufsMarcadas: string[] = []): ResumoUFs {
  const comCidade = new Set(ufsVisitadas(cidades, ufsMarcadas));
  const visitadas = ufs.filter((u) => comCidade.has(u.sigla)).length;
  return {
    visitados: visitadas,
    base: ufs.length,
    percentual: percentual(visitadas, ufs.length),
    faltam: ufs.filter((u) => !comCidade.has(u.sigla)),
  };
}

/** Liga/desliga um país na lista de visitados (sem alterar a lista original). */
export function alternarVisitado(visitados: string[], iso: string): string[] {
  return visitados.includes(iso) ? visitados.filter((i) => i !== iso) : [...visitados, iso];
}

/** Junta listas de países sem repetir. */
export function juntarPaises(visitados: string[], novos: string[]): string[] {
  return [...new Set([...visitados, ...novos])];
}

/** "8.499.361" */
export function formatarNumero(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Distância em km entre dois pontos pela fórmula de Haversine (raio médio da Terra 6371 km). */
export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Berços da civilização: conta se a pessoa esteve em pelo menos um país associado. ÷ 6 × 100. */
export function resumoBercos(bercos: Berco[], visitados: string[], nomeDoPais: (iso: string) => string = (i) => i): ResumoLista {
  const marcados = new Set(visitados);
  const itens = bercos.map((b) => {
    const achou = b.paises.filter((iso) => marcados.has(iso));
    return { nome: b.nome, conta: achou.length > 0, motivo: achou.length ? achou.map(nomeDoPais).join(', ') : undefined };
  });
  const v = itens.filter((i) => i.conta).length;
  return { visitados: v, base: bercos.length, percentual: percentual(v, bercos.length), itens };
}

/** Maravilhas: conta se há uma cidade marcada a até `raioKm` (50 km) da maravilha. ÷ 7 × 100. */
export function resumoMaravilhas(maravilhas: Maravilha[], cidades: Cidade[], raioKm = 50): ResumoLista {
  const itens = maravilhas.map((m) => {
    let melhor: { nome: string; km: number } | undefined;
    for (const c of cidades) {
      const km = haversine(m.lat, m.lon, c.lat, c.lon);
      if (km <= raioKm && (!melhor || km < melhor.km)) melhor = { nome: c.nome, km };
    }
    return { nome: m.nome, conta: !!melhor, motivo: melhor ? `${melhor.nome}, a ${Math.round(melhor.km)} km` : undefined };
  });
  const v = itens.filter((i) => i.conta).length;
  return { visitados: v, base: maravilhas.length, percentual: percentual(v, maravilhas.length), itens };
}

/**
 * Indicador livre – hemisférios: em quantos dos 4 hemisférios (Norte, Sul, Leste, Oeste)
 * há ao menos uma cidade visitada. Latitude 0 e longitude 0 contam para os dois lados.
 */
export function resumoHemisferios(cidades: Cidade[]): ResumoHemisferios {
  const norte = cidades.some((c) => c.lat >= 0);
  const sul = cidades.some((c) => c.lat <= 0);
  const leste = cidades.some((c) => c.lon >= 0);
  const oeste = cidades.some((c) => c.lon <= 0);
  const v = [norte, sul, leste, oeste].filter(Boolean).length;
  return { visitados: v, base: 4, percentual: percentual(v, 4), norte, sul, leste, oeste };
}
