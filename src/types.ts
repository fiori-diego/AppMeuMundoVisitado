/** Um país (ou território) vindo do GeoJSON do Natural Earth, já processado. */
export interface Pais {
  iso: string; // código ISO 3166-1 alfa-3, ex.: "BRA"
  iso2: string | null; // alfa-2, ex.: "BR" (a Nominatim usa este)
  nome: string; // nome em português
  continente: string; // como vem no Natural Earth, ex.: "South America"
  area: number; // km², calculada a partir dos polígonos
  populacao: number; // campo POP_EST do Natural Earth (estimativa de 2019)
  base195: boolean; // true = um dos 195 países (193 da ONU + Vaticano e Palestina)
}

/** Uma cidade visitada. */
export interface Cidade {
  id: string;
  nome: string;
  paisIso: string; // alfa-3
  uf?: string; // sigla da UF, só para cidades do Brasil
  ano?: number;
  lat: number;
  lon: number;
}

export interface UF {
  sigla: string;
  nome: string;
  codigo?: string; // código do IBGE, ex.: "35"
}

export interface Berco {
  nome: string;
  paises: string[]; // ISO alfa-3 dos países associados
}

/** Um lugar de uma coleção (patrimônio, maravilha, montanha...). */
export interface ItemColecao {
  id: string;
  nome: string;
  local?: string;
  cidade?: string; // cidade conhecida (museus): ao marcar, entra direto nas cidades, sem internet
  uf?: string;
  lat: number;
  lon: number;
  paises: string[]; // ISO alfa-3
}

/** Uma coleção de lugares, lida de src/data/colecoes/*.json. */
export interface Colecao {
  id: string;
  titulo: string;
  icone: string;
  cor: string; // cor do marcador no mapa e na legenda
  descricao: string;
  fonte: string;
  raioKm?: number; // se existir, uma cidade a até raioKm do lugar também faz ele contar
  adicionaCidade?: boolean; // false = marcar o lugar não cria cidade (montanhas, florestas...)
  itens: ItemColecao[];
  extra?: { rotulo: string; descricao: string; itens: ItemColecao[] }; // itens opcionais (ex.: museus 51 a 100)
}

/** Item de uma lista de conferência (berço ou maravilha), com o que fez contar. */
export interface ItemConferido {
  nome: string;
  conta: boolean;
  motivo?: string; // ex.: "Egito" ou "Cusco, a 75 km"
}

export interface ResumoLista extends Resumo {
  itens: ItemConferido[];
}

export interface ResumoColecao extends ResumoLista {
  id: string;
  titulo: string;
  icone: string;
}

export interface ResumoHemisferios extends Resumo {
  norte: boolean;
  sul: boolean;
  leste: boolean;
  oeste: boolean;
}

export interface Resumo {
  visitados: number;
  base: number;
  percentual: number;
}

export interface ResumoContinente extends Resumo {
  continente: string; // nome em português
}

export interface ResumoUFs extends Resumo {
  faltam: UF[];
}

/** Erro de uma linha do CSV. A linha 1 é o cabeçalho. */
export interface ErroLinha {
  linha: number;
  motivo: string;
}

/** Linha válida de cidade no CSV; lat/lon podem faltar (aí busca na Nominatim). */
export type CidadeCsv = Omit<Cidade, 'id' | 'lat' | 'lon'> & { linha: number; lat?: number; lon?: number };

export interface ResultadoCsv {
  paises: string[];
  ufs: string[]; // linhas tipo "estado" (UFs marcadas por toque)
  lugares: string[]; // linhas tipo "lugar" (chave "colecao:id")
  cidades: CidadeCsv[];
  erros: ErroLinha[];
}

/**
 * Lembrança de uma viagem: foto, frase e ano. O "alvo" diz a que ela pertence:
 * "pais:BRA", "cidade:<id da cidade>" ou "lugar:unesco:89".
 */
export interface Lembranca {
  alvo: string;
  texto?: string;
  ano?: number;
  foto?: string; // caminho do arquivo copiado para a pasta do app
}

/** Um item da linha do tempo. */
export interface EntradaTempo {
  alvo: string;
  titulo: string;
  ano?: number;
  texto?: string;
  foto?: string;
}

export interface Decada {
  decada: number; // 1970, 1980...
  rotulo: string; // "Anos 70", "Anos 2000"
  itens: EntradaTempo[];
}

/** Cidades nos extremos do que a pessoa visitou. */
export interface Extremos {
  norte: Cidade;
  sul: Cidade;
  leste: Cidade;
  oeste: Cidade;
}

/** Números a partir de "Minha casa". */
export interface ResumoCasa {
  casa: Cidade;
  maisLonge?: { cidade: Cidade; km: number };
  totalKm: number; // ida e volta de casa até cada cidade visitada
  cidades: number;
}
