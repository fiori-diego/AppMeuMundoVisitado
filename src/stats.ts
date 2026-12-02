import {
  Berco,
  Cidade,
  Colecao,
  Extremos,
  ItemColecao,
  Pais,
  Resumo,
  ResumoCasa,
  ResumoColecao,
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

/** População por extenso, para ler fácil: "7,63 bilhões", "215 milhões", "53 mil". */
export function formatarPessoas(n: number): string {
  const virgula = (x: number, casas: number) => x.toFixed(casas).replace('.', ',');
  if (n >= 1e9) return `${virgula(n / 1e9, 2)} bilhões`;
  if (n >= 1e6) return `${Math.round(n / 1e6)} ${Math.round(n / 1e6) === 1 ? 'milhão' : 'milhões'}`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} mil`;
  return formatarNumero(n);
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

/** Chave de um lugar de coleção, ex.: "unesco:89". */
export const chaveLugar = (colecaoId: string, itemId: string) => `${colecaoId}:${itemId}`;

/** Cidade mais próxima do ponto, se estiver a até `raioKm`. */
export function cidadeProxima(cidades: Cidade[], lat: number, lon: number, raioKm: number): { cidade: Cidade; km: number } | undefined {
  let melhor: { cidade: Cidade; km: number } | undefined;
  for (const c of cidades) {
    const km = haversine(lat, lon, c.lat, c.lon);
    if (km <= raioKm && (!melhor || km < melhor.km)) melhor = { cidade: c, km };
  }
  return melhor;
}

/**
 * Coleção (patrimônios, maravilhas, cumes...): itens visitados ÷ itens da coleção × 100.
 * Um item conta se a pessoa o marcou, ou, quando a coleção tem raioKm, se há uma cidade
 * visitada a até raioKm dele (distância de Haversine). Ex.: maravilhas com raio de 50 km.
 */
export function resumoColecao(colecao: Colecao, lugares: string[], cidades: Cidade[]): ResumoColecao {
  const marcados = new Set(lugares);
  const itens = colecao.itens.map((item) => {
    if (marcados.has(chaveLugar(colecao.id, item.id))) return { nome: item.nome, conta: true, motivo: 'marcado por você' };
    const perto = colecao.raioKm ? cidadeProxima(cidades, item.lat, item.lon, colecao.raioKm) : undefined;
    return { nome: item.nome, conta: !!perto, motivo: perto ? `${perto.cidade.nome}, a ${Math.round(perto.km)} km` : undefined };
  });
  const v = itens.filter((i) => i.conta).length;
  const base = colecao.itens.length;
  return { id: colecao.id, titulo: colecao.titulo, icone: colecao.icone, visitados: v, base, percentual: percentual(v, base), itens };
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

/**
 * Separa o que foi marcado em países da base (os 195 que entram nas contas)
 * e "fora da base": territórios e regiões como Groenlândia, Hong Kong ou Antártida.
 * Explica por que a lista pode ter mais itens do que o relatório conta.
 */
export function separarBase(paises: Pais[], visitados: string[]): { base: string[]; fora: string[] } {
  const naBase = new Set(paises.filter((p) => p.base195).map((p) => p.iso));
  return { base: visitados.filter((i) => naBase.has(i)), fora: visitados.filter((i) => !naBase.has(i)) };
}

/**
 * O que marcar quando a pessoa toca em "Já estive aqui":
 * - item com cidade no JSON (museus): adiciona essa cidade, sem internet;
 * - coleção com adicionaCidade !== false (UNESCO, maravilhas): descobrir a cidade pela Nominatim;
 * - o país só é marcado direto quando o lugar fica em um país só (a Cordilheira dos Andes
 *   passa por 7 países: não dá para saber por qual deles a pessoa passou).
 */
export function planoMarcacao(colecao: Colecao, item: ItemColecao): {
  paisIso?: string;
  cidade?: Omit<Cidade, 'id'>;
  geocodificar: boolean;
} {
  const paisIso = item.paises.length === 1 ? item.paises[0] : undefined;
  if (item.cidade) {
    return { paisIso: item.paises[0], cidade: { nome: item.cidade, paisIso: item.paises[0], uf: item.uf, lat: item.lat, lon: item.lon }, geocodificar: false };
  }
  return { paisIso, geocodificar: colecao.adicionaCidade !== false };
}

/** Coleção com os itens extras (ex.: "Ver os 100 museus") quando a pessoa escolheu expandir. */
export function colecaoAtiva(colecao: Colecao, expandida: boolean): Colecao {
  if (!expandida || !colecao.extra) return colecao;
  return { ...colecao, itens: [...colecao.itens, ...colecao.extra.itens] };
}

/** Cidades mais ao norte, sul, leste e oeste entre as visitadas (null se não houver cidades). */
export function extremos(cidades: Cidade[]): Extremos | null {
  if (!cidades.length) return null;
  const pega = (melhor: (a: Cidade, b: Cidade) => boolean) => cidades.reduce((m, c) => (melhor(c, m) ? c : m));
  return {
    norte: pega((a, b) => a.lat > b.lat),
    sul: pega((a, b) => a.lat < b.lat),
    leste: pega((a, b) => a.lon > b.lon),
    oeste: pega((a, b) => a.lon < b.lon),
  };
}

/**
 * Minha casa: a cidade visitada mais longe de casa e o total de km somando
 * ida e volta de casa até cada cidade (distância em linha reta, Haversine).
 */
export function resumoCasa(casa: Cidade, cidades: Cidade[]): ResumoCasa {
  let maisLonge: { cidade: Cidade; km: number } | undefined;
  let total = 0;
  let n = 0;
  for (const c of cidades) {
    if (c.id === casa.id) continue;
    const km = haversine(casa.lat, casa.lon, c.lat, c.lon);
    total += 2 * km;
    n++;
    if (!maisLonge || km > maisLonge.km) maisLonge = { cidade: c, km };
  }
  return { casa, maisLonge, totalKm: Math.round(total), cidades: n };
}
