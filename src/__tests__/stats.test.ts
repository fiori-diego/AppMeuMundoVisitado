import { describe, expect, it } from '@jest/globals';
import {
  alternarVisitado,
  formatarNumero,
  formatarPercentual,
  juntarPaises,
  percentual,
  resumoMundo,
  resumoPorContinente,
  resumoSoma,
  resumoUFs,
} from '../stats';
import { Cidade, Pais } from '../types';
import paisesReais from '../data/paises.json';

const p = (iso: string, continente: string, base195 = true, area = 10, populacao = 100): Pais => ({
  iso,
  iso2: null,
  nome: iso,
  continente,
  area,
  populacao,
  base195,
});
const paises: Pais[] = [
  p('BRA', 'South America', true, 60, 200),
  p('ARG', 'South America'),
  p('PRT', 'Europe'),
  p('ITA', 'Europe'),
  p('ESP', 'Europe'),
  p('GRL', 'North America', false, 1000, 1), // território: fora da base
];

describe('percentual', () => {
  it('calcula com 1 casa decimal', () => expect(percentual(14, 195)).toBe(7.2));
  it('total zero devolve 0', () => expect(percentual(3, 0)).toBe(0));
  it('formata com vírgula', () => expect(formatarPercentual(7.18)).toBe('7,2%'));
});

describe('resumoMundo', () => {
  it('conta só países da base', () => {
    expect(resumoMundo(paises, ['BRA', 'GRL'])).toEqual({ visitados: 1, base: 5, percentual: 20 });
  });
  it('nenhum visitado', () => expect(resumoMundo(paises, []).percentual).toBe(0));
});

describe('resumoPorContinente', () => {
  it('agrupa e traduz os continentes, ignorando territórios', () => {
    expect(resumoPorContinente(paises, ['BRA', 'PRT', 'GRL'])).toEqual([
      { continente: 'América do Sul', visitados: 1, base: 2, percentual: 50 },
      { continente: 'Europa', visitados: 1, base: 3, percentual: 33.3 },
    ]);
  });
});

describe('alternarVisitado', () => {
  it('marca e desmarca', () => {
    expect(alternarVisitado(['BRA'], 'PRT')).toEqual(['BRA', 'PRT']);
    expect(alternarVisitado(['BRA', 'PRT'], 'BRA')).toEqual(['PRT']);
  });
});

describe('dados reais do GeoJSON', () => {
  it('a base tem 195 países em 6 continentes', () => {
    const r = resumoPorContinente(paisesReais as Pais[], []);
    expect(resumoMundo(paisesReais as Pais[], []).base).toBe(195);
    expect(r).toHaveLength(6);
    expect(r.reduce((s, c) => s + c.base, 0)).toBe(195);
  });
  it('todo país da base tem área, população e código alfa-2', () => {
    const base = (paisesReais as Pais[]).filter((p) => p.base195);
    expect(base.every((p) => p.area > 0 && p.populacao > 0 && p.iso2)).toBe(true);
  });
});

describe('resumoSoma (território e população)', () => {
  // base: BRA 60 + ARG/PRT/ITA/ESP 10 cada = 100 de área; população 200 + 4×100 = 600
  it('soma a área dos visitados da base', () => {
    expect(resumoSoma(paises, ['BRA', 'PRT', 'GRL'], 'area')).toEqual({ visitados: 70, base: 100, percentual: 70 });
  });
  it('soma a população dos visitados da base', () => {
    expect(resumoSoma(paises, ['BRA'], 'populacao').percentual).toBe(33.3);
  });
});

describe('resumoUFs', () => {
  const ufs = [{ sigla: 'SP', nome: 'São Paulo' }, { sigla: 'RJ', nome: 'Rio de Janeiro' }, { sigla: 'MG', nome: 'Minas Gerais' }];
  const c = (paisIso: string, uf?: string): Cidade => ({ id: Math.random().toString(), nome: 'x', paisIso, uf, lat: 0, lon: 0 });
  it('conta UFs com cidade e lista as que faltam', () => {
    const r = resumoUFs([c('BRA', 'SP'), c('BRA', 'SP'), c('BRA', 'RJ'), c('PRT', 'MG'), c('BRA')], ufs);
    expect(r.visitados).toBe(2);
    expect(r.percentual).toBe(66.7);
    expect(r.faltam.map((u) => u.sigla)).toEqual(['MG']);
  });
});

describe('utilidades', () => {
  it('junta países sem repetir', () => expect(juntarPaises(['BRA'], ['PRT', 'BRA'])).toEqual(['BRA', 'PRT']));
  it('formata número com ponto de milhar', () => expect(formatarNumero(8499361)).toBe('8.499.361'));
});
