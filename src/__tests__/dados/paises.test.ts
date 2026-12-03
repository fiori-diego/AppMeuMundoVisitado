// Testes de DADOS (Bronze e Ouro): conferem se os arquivos gerados pelos scripts continuam
// coerentes entre si. Se alguém rodar um script de novo e algo quebrar, é aqui que aparece.
import { describe, expect, it } from '@jest/globals';
import mapa from '../../data/mapa.json';
import paises from '../../data/paises.json';
import ufsMapa from '../../data/ufs-mapa.json';
import ufs from '../../data/ufs.json';
import { resumoMundo, resumoPorContinente } from '../../stats';
import { Pais } from '../../types';

const lista = paises as Pais[];
const isos = new Set(lista.map((p) => p.iso));

describe('Bronze – países (scripts/ e Natural Earth)', () => {
  it('a base tem 195 países em 6 continentes', () => {
    const r = resumoPorContinente(lista, []);
    expect(resumoMundo(lista, []).base).toBe(195);
    expect(r).toHaveLength(6);
    expect(r.reduce((s, c) => s + c.base, 0)).toBe(195);
  });

  it('todo país da base tem área, população e código alfa-2', () => {
    const base = lista.filter((p) => p.base195);
    expect(base.every((p) => p.area > 0 && p.populacao > 0 && p.iso2)).toBe(true);
  });

  it('códigos ISO são únicos e nenhum ficou como -99', () => {
    expect(isos.size).toBe(lista.length);
    expect(lista.filter((p) => !/^[A-Z]{3}$/.test(p.iso)).map((p) => p.iso)).toEqual([]);
  });

  it('todo polígono do mapa tem um país em paises.json (senão o toque não acha o país)', () => {
    const semPais = mapa.features.map((f) => f.properties.iso).filter((iso) => !isos.has(iso));
    expect(semPais).toEqual([]);
  });
});

describe('Ouro – estados do Brasil (IBGE)', () => {
  it('27 UFs na lista e no mapa, com as mesmas siglas', () => {
    expect(ufs).toHaveLength(27);
    expect(ufsMapa.features.map((f) => f.properties.sigla).sort()).toEqual(ufs.map((u) => u.sigla).sort());
  });
});
