import { describe, expect, it } from '@jest/globals';
import { descreverErros, gerarCsv, interpretarCsv } from '../../csv';
import { Cidade, Pais } from '../../types';

const p = (iso: string): Pais => ({ iso, iso2: null, nome: iso, continente: 'X', area: 1, populacao: 1, base195: true });
const paises = [p('BRA'), p('PRT'), p('ITA'), p('PER')];
const ufs = [{ sigla: 'SP', nome: 'São Paulo' }, { sigla: 'RJ', nome: 'Rio de Janeiro' }];
const CAB = 'tipo,pais_iso3,cidade,uf_estado,ano,latitude,longitude\n';

describe('interpretarCsv', () => {
  it('lê o exemplo do enunciado', () => {
    const r = interpretarCsv(
      CAB + 'pais,PRT,,,1998,,\ncidade,BRA,Araras,SP,1975,-22.3572,-47.3842\ncidade,PER,Cusco,,2012,,\n',
      paises,
      ufs,
    );
    expect(r.erros).toEqual([]);
    expect(r.paises).toEqual(['PRT']);
    expect(r.cidades).toEqual([
      { linha: 3, nome: 'Araras', paisIso: 'BRA', uf: 'SP', ano: 1975, lat: -22.3572, lon: -47.3842 },
      { linha: 4, nome: 'Cusco', paisIso: 'PER', uf: undefined, ano: 2012, lat: undefined, lon: undefined },
    ]);
  });

  it('ignora e informa linhas inválidas com o número da linha', () => {
    const r = interpretarCsv(
      CAB + 'pais,XYZ,,,,,\nviagem,BRA,,,,,\ncidade,BRA,,SP,,,\ncidade,BRA,Lugar,ZZ,,,\ncidade,ITA,Roma,,3000,,\ncidade,ITA,Roma,,,41.9,\ncidade,ITA,Roma,,,99,12\npais,ita,,,,,\n',
      paises,
      ufs,
    );
    expect(r.erros.map((e) => e.linha)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(r.erros[0].motivo).toBe('país desconhecido (XYZ)');
    expect(r.paises).toEqual(['ITA']); // minúsculas são aceitas
  });

  it('acusa cabeçalho errado', () => {
    const r = interpretarCsv('pais,cidade\nBRA,Araras\n', paises, ufs);
    expect(r.erros[0].linha).toBe(1);
  });

  it('descreve os erros em linguagem simples', () => {
    expect(descreverErros([{ linha: 7, motivo: 'país desconhecido (XYZ)' }])).toBe(
      '1 linha não pôde ser importada:\nlinha 7 – país desconhecido (XYZ)',
    );
  });
});

describe('arquivo exemplo_viagens.csv', () => {
  it('tem 19 linhas de dados, 2 delas com erro de propósito', () => {
    const fs = require('fs') as typeof import('fs');
    const paisesReais = require('../../data/paises.json') as Pais[];
    const ufsReais = require('../../data/ufs.json');
    const r = interpretarCsv(fs.readFileSync(`${__dirname}/../../../exemplo_viagens.csv`, 'utf8'), paisesReais, ufsReais);
    expect(r.paises).toEqual(['PRT', 'ARG', 'CHL']);
    expect(r.cidades).toHaveLength(14);
    expect(r.cidades.filter((c) => c.lat === undefined).map((c) => c.nome)).toEqual(['Cusco', 'Porto']);
    expect(r.erros).toEqual([
      { linha: 19, motivo: 'país desconhecido (XYZ)' },
      { linha: 20, motivo: 'UF desconhecida (ZZ)' },
    ]);
  });
});

describe('estados e exportação', () => {
  it('lê linhas tipo estado', () => {
    const r = interpretarCsv(CAB + 'estado,BRA,,sp,,,\nestado,PRT,,SP,,,\nestado,BRA,,ZZ,,,\n', paises, ufs);
    expect(r.ufs).toEqual(['SP']);
    expect(r.erros.map((e) => e.linha)).toEqual([3, 4]);
  });

  it('o CSV exportado volta igual na importação', () => {
    const cidades: Cidade[] = [
      { id: '1', nome: 'Araras', paisIso: 'BRA', uf: 'SP', ano: 1975, lat: -22.3572, lon: -47.3842 },
      { id: '2', nome: 'Roma, a eterna', paisIso: 'ITA', lat: 41.9028, lon: 12.4964 },
    ];
    const csv = gerarCsv(['PRT', 'BRA'], ['RJ'], cidades, [{ chave: 'unesco:1100', paisIso: 'BRA' }]);
    expect(csv.split('\n')[0]).toBe('tipo,pais_iso3,cidade,uf_estado,ano,latitude,longitude');
    const r = interpretarCsv(csv, paises, ufs, new Set(['unesco:1100']));
    expect(r.erros).toEqual([]);
    expect(r.paises).toEqual(['BRA', 'PRT', 'BRA']);
    expect(r.ufs).toEqual(['RJ']);
    expect(r.lugares).toEqual(['unesco:1100']);
    expect(r.cidades.map((c) => [c.nome, c.uf, c.ano, c.lat, c.lon])).toEqual([
      ['Araras', 'SP', 1975, -22.3572, -47.3842],
      ['Roma, a eterna', undefined, undefined, 41.9028, 12.4964],
    ]);
  });
});

describe('lugares de coleções no CSV', () => {
  it('recusa lugar desconhecido', () => {
    const r = interpretarCsv(CAB + 'lugar,BRA,unesco:999999,,,,\n', paises, ufs, new Set(['unesco:1100']));
    expect(r.erros).toEqual([{ linha: 2, motivo: 'lugar desconhecido (unesco:999999)' }]);
  });
});
