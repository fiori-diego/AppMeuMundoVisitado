import { Cidade, Pais } from './types';

// Política da Nominatim: no máximo 1 requisição por segundo, User-Agent que identifique o app,
// e nada de autocompletar a cada letra (só buscamos quando a pessoa toca em "Buscar").
const URL_BASE = 'https://nominatim.openstreetmap.org';
const USER_AGENT = 'MeuMundoVisitado/1.0 (atividade academica EGC181 FHO/UNIARARAS)';
let ultima = 0;

async function esperarVez() {
  const espera = ultima + 1100 - Date.now();
  if (espera > 0) await new Promise((r) => setTimeout(r, espera));
  ultima = Date.now();
}

interface RespostaNominatim {
  lat: string;
  lon: string;
  name: string;
  display_name: string;
  address?: {
    country_code?: string;
    'ISO3166-2-lvl4'?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
  };
}

/** Converte uma resposta da Nominatim em cidade do app (ou null se o país for desconhecido). */
function paraCidade(d: RespostaNominatim, paises: Pais[], nome: string): Omit<Cidade, 'id'> | null {
  const iso2 = (d.address?.country_code ?? '').toUpperCase();
  const paisIso = paises.find((p) => p.iso2?.toUpperCase() === iso2)?.iso;
  if (!paisIso) return null; // sem país conhecido (ex.: alto-mar, Antártida)
  const sub = d.address?.['ISO3166-2-lvl4'] ?? ''; // "BR-SP"
  return {
    nome,
    paisIso,
    uf: paisIso === 'BRA' && sub.startsWith('BR-') ? sub.slice(3) : undefined,
    lat: Number(d.lat),
    lon: Number(d.lon),
  };
}

async function pedir<T>(caminho: string, params: Record<string, string>): Promise<T> {
  await esperarVez();
  const q = new URLSearchParams({ ...params, format: 'jsonv2', addressdetails: '1', 'accept-language': 'pt-BR,pt,en' });
  const resp = await fetch(`${URL_BASE}/${caminho}?${q}`, { headers: { 'User-Agent': USER_AGENT } });
  if (!resp.ok) throw new Error(`Nominatim respondeu ${resp.status}`);
  return resp.json();
}

export interface Lugar {
  descricao: string; // texto completo, para a pessoa escolher
  cidade: Omit<Cidade, 'id'>;
}

/** Busca lugares pelo nome. `iso2` (opcional) limita a um país. */
export async function buscarLugares(texto: string, paises: Pais[], iso2?: string, limite = 5): Promise<Lugar[]> {
  const params: Record<string, string> = { q: texto, limit: String(limite) };
  if (iso2) params.countrycodes = iso2.toLowerCase();
  const dados = await pedir<RespostaNominatim[]>('search', params);
  const lugares: Lugar[] = [];
  for (const d of dados) {
    const cidade = paraCidade(d, paises, d.name || d.display_name.split(',')[0]);
    if (cidade) lugares.push({ descricao: d.display_name, cidade });
  }
  return lugares;
}

/**
 * Geocodificação reversa: descobre a cidade de um ponto (ex.: de um patrimônio da UNESCO).
 * zoom=10 pede o nível de cidade. Devolve null se não houver cidade nem país conhecido.
 */
export async function cidadePorCoordenada(lat: number, lon: number, paises: Pais[]): Promise<Omit<Cidade, 'id'> | null> {
  const d = await pedir<RespostaNominatim & { error?: string }>('reverse', { lat: String(lat), lon: String(lon), zoom: '10' });
  if (d.error) return null;
  const a = d.address ?? {};
  const nome = a.city ?? a.town ?? a.village ?? a.municipality ?? d.name;
  return nome ? paraCidade(d, paises, nome) : null;
}
