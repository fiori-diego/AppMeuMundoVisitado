import { Cidade, Pais } from './types';

// Política da Nominatim: no máximo 1 requisição por segundo, User-Agent que identifique o app,
// e nada de autocompletar a cada letra (só buscamos quando a pessoa toca em "Buscar").
const URL_BASE = 'https://nominatim.openstreetmap.org/search';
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
  address?: { country_code?: string; 'ISO3166-2-lvl4'?: string };
}

export interface Lugar {
  descricao: string; // texto completo, para a pessoa escolher
  cidade: Omit<Cidade, 'id'>;
}

/** Busca lugares pelo nome. `iso2` (opcional) limita a um país. */
export async function buscarLugares(texto: string, paises: Pais[], iso2?: string, limite = 5): Promise<Lugar[]> {
  await esperarVez();
  const params = new URLSearchParams({ q: texto, format: 'jsonv2', addressdetails: '1', limit: String(limite), 'accept-language': 'pt-BR' });
  if (iso2) params.set('countrycodes', iso2.toLowerCase());
  const resp = await fetch(`${URL_BASE}?${params}`, { headers: { 'User-Agent': USER_AGENT } });
  if (!resp.ok) throw new Error(`Nominatim respondeu ${resp.status}`);
  const dados: RespostaNominatim[] = await resp.json();

  const porIso2 = new Map(paises.filter((p) => p.iso2).map((p) => [p.iso2!.toUpperCase(), p.iso]));
  const lugares: Lugar[] = [];
  for (const d of dados) {
    const paisIso = porIso2.get((d.address?.country_code ?? '').toUpperCase());
    if (!paisIso) continue; // sem país conhecido (ex.: alto-mar)
    const sub = d.address?.['ISO3166-2-lvl4'] ?? ''; // "BR-SP"
    lugares.push({
      descricao: d.display_name,
      cidade: {
        nome: d.name || d.display_name.split(',')[0],
        paisIso,
        uf: paisIso === 'BRA' && sub.startsWith('BR-') ? sub.slice(3) : undefined,
        lat: Number(d.lat),
        lon: Number(d.lon),
      },
    });
  }
  return lugares;
}
