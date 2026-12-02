import { describe, expect, it } from '@jest/globals';
import { alternarVisitado, formatarPercentual, percentual, resumoMundo, resumoPorContinente } from '../stats';
import { Pais } from '../types';
import paisesReais from '../data/paises.json';

const p = (iso: string, continente: string, base195 = true): Pais => ({ iso, nome: iso, continente, populacao: 1, base195 });
const paises: Pais[] = [
  p('BRA', 'South America'),
  p('ARG', 'South America'),
  p('PRT', 'Europe'),
  p('ITA', 'Europe'),
  p('ESP', 'Europe'),
  p('GRL', 'North America', false), // território: fora da base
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
});
