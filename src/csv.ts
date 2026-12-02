import Papa from 'papaparse';
import { Cidade, Pais, ResultadoCsv, UF } from './types';

export const CABECALHO = ['tipo', 'pais_iso3', 'cidade', 'uf_estado', 'ano', 'latitude', 'longitude'];

/**
 * Lê o texto do CSV e separa linhas válidas e inválidas (função pura, sem rede).
 * Formato: tipo,pais_iso3,cidade,uf_estado,ano,latitude,longitude
 * tipo = pais | cidade | estado | lugar. Extensões do app:
 *   estado,BRA,,SP,,,          UF marcada por toque
 *   lugar,EGY,unesco:89,,,,    lugar de uma coleção (a chave vai na coluna "cidade")
 */
export function interpretarCsv(texto: string, paises: Pais[], ufs: UF[], lugaresValidos: Set<string> = new Set()): ResultadoCsv {
  const resultado: ResultadoCsv = { paises: [], ufs: [], lugares: [], cidades: [], erros: [] };
  const conhecidos = new Set(paises.map((p) => p.iso));
  const siglas = new Set(ufs.map((u) => u.sigla));
  const anoAtual = new Date().getFullYear();

  const { data, meta } = Papa.parse<Record<string, string>>(texto.replace(/^﻿/, ''), {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  const faltando = CABECALHO.filter((c) => !meta.fields?.includes(c));
  if (faltando.length) {
    resultado.erros.push({ linha: 1, motivo: `cabeçalho sem a(s) coluna(s): ${faltando.join(', ')}` });
    return resultado;
  }

  data.forEach((bruta, i) => {
    const linha = i + 2; // linha 1 = cabeçalho
    const v = (c: string) => (bruta[c] ?? '').trim();
    const erro = (motivo: string) => resultado.erros.push({ linha, motivo });

    const tipo = v('tipo').toLowerCase();
    const iso = v('pais_iso3').toUpperCase();
    if (!['pais', 'cidade', 'estado', 'lugar'].includes(tipo)) return erro('tipo deve ser "pais", "cidade", "estado" ou "lugar"');
    if (!conhecidos.has(iso)) return erro(`país desconhecido (${iso || 'vazio'})`);

    let ano: number | undefined;
    if (v('ano')) {
      ano = Number(v('ano'));
      if (!Number.isInteger(ano) || ano < 1900 || ano > anoAtual) return erro(`ano inválido (${v('ano')})`);
    }
    if (tipo === 'pais') {
      resultado.paises.push(iso);
      return;
    }
    if (tipo === 'lugar') {
      const chave = v('cidade');
      if (!lugaresValidos.has(chave)) return erro(`lugar desconhecido (${chave || 'vazio'})`);
      resultado.lugares.push(chave);
      resultado.paises.push(iso);
      return;
    }
    if (tipo === 'estado') {
      const sigla = v('uf_estado').toUpperCase();
      if (iso !== 'BRA') return erro('tipo "estado" só vale para o Brasil (BRA)');
      if (!siglas.has(sigla)) return erro(`UF desconhecida (${sigla || 'vazia'})`);
      resultado.ufs.push(sigla);
      return;
    }

    const nome = v('cidade');
    if (!nome) return erro('cidade sem nome');
    const uf = v('uf_estado').toUpperCase() || undefined;
    if (iso === 'BRA' && uf && !siglas.has(uf)) return erro(`UF desconhecida (${uf})`);

    const temLat = v('latitude') !== '';
    const temLon = v('longitude') !== '';
    if (temLat !== temLon) return erro('informe latitude e longitude juntas, ou deixe as duas vazias');
    let lat: number | undefined;
    let lon: number | undefined;
    if (temLat) {
      lat = Number(v('latitude'));
      lon = Number(v('longitude'));
      if (!(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return erro('coordenadas inválidas');
    }
    resultado.cidades.push({ linha, nome, paisIso: iso, uf: iso === 'BRA' ? uf : undefined, ano, lat, lon });
  });
  return resultado;
}

/** "3 linhas não puderam ser importadas: linha 7 – país desconhecido (XYZ); ..." */
export function descreverErros(erros: { linha: number; motivo: string }[]): string {
  if (!erros.length) return '';
  const n = erros.length;
  const lista = erros.map((e) => `linha ${e.linha} – ${e.motivo}`).join('\n');
  return `${n} ${n === 1 ? 'linha não pôde ser importada' : 'linhas não puderam ser importadas'}:\n${lista}`;
}

/** Gera o CSV (mesmo formato da importação) com os países, estados, lugares e cidades marcados. */
export function gerarCsv(
  visitados: string[],
  ufsMarcadas: string[],
  cidades: Cidade[],
  lugares: { chave: string; paisIso: string }[] = [],
): string {
  const linhas: (string | number)[][] = [
    ...[...visitados].sort().map((iso) => ['pais', iso, '', '', '', '', '']),
    ...[...ufsMarcadas].sort().map((uf) => ['estado', 'BRA', '', uf, '', '', '']),
    ...lugares.map((l) => ['lugar', l.paisIso, l.chave, '', '', '', '']),
    ...cidades.map((c) => ['cidade', c.paisIso, c.nome, c.uf ?? '', c.ano ?? '', c.lat.toFixed(5), c.lon.toFixed(5)]),
  ];
  return Papa.unparse({ fields: CABECALHO, data: linhas }, { newline: '\n' }) + '\n';
}
