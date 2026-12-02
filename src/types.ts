/** Um país (ou território) vindo do GeoJSON do Natural Earth, já processado. */
export interface Pais {
  iso: string; // código ISO 3166-1 alfa-3, ex.: "BRA"
  nome: string; // nome em português
  continente: string; // como vem no Natural Earth, ex.: "South America"
  populacao: number;
  base195: boolean; // true = um dos 195 países (193 da ONU + Vaticano e Palestina)
}

export interface ResumoMundo {
  visitados: number;
  base: number;
  percentual: number;
}

export interface ResumoContinente extends ResumoMundo {
  continente: string; // nome em português
}
