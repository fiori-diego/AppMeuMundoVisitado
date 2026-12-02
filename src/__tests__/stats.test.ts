import { describe, expect, it } from '@jest/globals';
import {
  alternarVisitado,
  formatarNumero,
  formatarPessoas,
  formatarPercentual,
  juntarPaises,
  percentual,
  resumoMundo,
  resumoPorContinente,
  resumoSoma,
  resumoBercos,
  resumoHemisferios,
  resumoColecao,
  cidadeProxima,
  chaveLugar,
  separarBase,
  planoMarcacao,
  colecaoAtiva,
  extremos,
  resumoCasa,
  resumoUFs,
  haversine,
} from '../stats';
import { Cidade, Colecao, Pais } from '../types';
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

describe('UFs marcadas por toque', () => {
  const ufs = [{ sigla: 'SP', nome: 'São Paulo' }, { sigla: 'RJ', nome: 'Rio de Janeiro' }];
  it('soma UFs tocadas e UFs com cidade, sem repetir', () => {
    const cid: Cidade = { id: '1', nome: 'Araras', paisIso: 'BRA', uf: 'SP', lat: 0, lon: 0 };
    expect(resumoUFs([cid], ufs, ['SP', 'RJ']).visitados).toBe(2);
    expect(resumoUFs([], ufs, ['RJ']).faltam.map((u) => u.sigla)).toEqual(['SP']);
  });
});

describe('haversine', () => {
  it('distância zero no mesmo ponto', () => expect(haversine(10, 20, 10, 20)).toBe(0));
  it('Rio–São Paulo ≈ 360 km', () => {
    const km = haversine(-22.9068, -43.1729, -23.5505, -46.6333);
    expect(km).toBeGreaterThan(350);
    expect(km).toBeLessThan(365);
  });
  it('1 grau de latitude ≈ 111,2 km', () => expect(haversine(0, 0, 1, 0)).toBeCloseTo(111.19, 1));
});

describe('berços e maravilhas', () => {
  const bercos = [{ nome: 'Mesopotâmia', paises: ['IRQ', 'SYR'] }, { nome: 'Egito', paises: ['EGY'] }];
  it('berço conta com qualquer país associado', () => {
    const r = resumoBercos(bercos, ['SYR', 'BRA']);
    expect(r.visitados).toBe(1);
    expect(r.percentual).toBe(50);
    expect(r.itens[0]).toEqual({ nome: 'Mesopotâmia', conta: true, motivo: 'SYR' });
  });
});

describe('coleções', () => {
  const c = (nome: string, lat: number, lon: number): Cidade => ({ id: nome, nome, paisIso: 'BRA', lat, lon });
  const maravilhas: Colecao = {
    id: 'maravilhas', titulo: 'Maravilhas', icone: '🗿', cor: '#D55E00', descricao: '', fonte: '', raioKm: 50,
    itens: [
      { id: 'cristo', nome: 'Cristo Redentor', lat: -22.9519, lon: -43.2105, paises: ['BRA'] },
      { id: 'coliseu', nome: 'Coliseu', lat: 41.8902, lon: 12.4922, paises: ['ITA'] },
    ],
  };
  it('item conta com cidade a até raioKm (Haversine)', () => {
    const r = resumoColecao(maravilhas, [], [c('Niterói', -22.8832, -43.1034), c('Rio de Janeiro', -22.9068, -43.1729)]);
    expect(r.visitados).toBe(1);
    expect(r.itens[0].motivo).toBe('Rio de Janeiro, a 6 km');
  });
  it('item não conta com cidade longe', () => {
    expect(resumoColecao(maravilhas, [], [c('São Paulo', -23.55, -46.63)]).visitados).toBe(0);
  });
  it('item marcado pela pessoa conta, mesmo sem cidade', () => {
    const r = resumoColecao(maravilhas, [chaveLugar('maravilhas', 'coliseu'), 'outra:coliseu'], []);
    expect(r).toMatchObject({ visitados: 1, base: 2, percentual: 50 });
    expect(r.itens[1].motivo).toBe('marcado por você');
  });
  it('sem raioKm, só conta o que foi marcado', () => {
    const semRaio = { ...maravilhas, raioKm: undefined };
    expect(resumoColecao(semRaio, [], [c('Rio de Janeiro', -22.9068, -43.1729)]).visitados).toBe(0);
  });
  it('acha a cidade mais próxima dentro do raio', () => {
    const cs = [c('A', 0, 0.05), c('B', 0, 0.01)];
    expect(cidadeProxima(cs, 0, 0, 10)?.cidade.nome).toBe('B');
    expect(cidadeProxima(cs, 10, 10, 10)).toBeUndefined();
  });
});

describe('hemisférios', () => {
  it('conta os hemisférios com cidade', () => {
    const c = (lat: number, lon: number): Cidade => ({ id: `${lat}`, nome: 'x', paisIso: 'BRA', lat, lon });
    const r = resumoHemisferios([c(-22, -47), c(41, 12)]);
    expect(r).toMatchObject({ norte: true, sul: true, leste: true, oeste: true, visitados: 4, percentual: 100 });
    expect(resumoHemisferios([]).visitados).toBe(0);
  });
});

describe('separarBase', () => {
  it('separa países da base de territórios', () => {
    expect(separarBase(paises, ['BRA', 'GRL', 'PRT', 'XYZ'])).toEqual({ base: ['BRA', 'PRT'], fora: ['GRL', 'XYZ'] });
  });
  it('dados reais: Groenlândia, Hong Kong e Antártida ficam fora da base', () => {
    const r = separarBase(paisesReais as Pais[], ['BRA', 'GRL', 'HKG', 'ATA', 'VAT', 'PSE']);
    expect(r).toEqual({ base: ['BRA', 'VAT', 'PSE'], fora: ['GRL', 'HKG', 'ATA'] });
  });
});

describe('planoMarcacao', () => {
  const col = (extra: Partial<Colecao>): Colecao => ({ id: 'x', titulo: '', icone: '', cor: '#000', descricao: '', fonte: '', itens: [], ...extra });
  it('museu: usa a cidade do JSON, sem internet', () => {
    const masp = { id: 'masp', nome: 'MASP', cidade: 'São Paulo', uf: 'SP', lat: -23.56, lon: -46.65, paises: ['BRA'] };
    expect(planoMarcacao(col({ raioKm: 5 }), masp)).toEqual({
      paisIso: 'BRA',
      cidade: { nome: 'São Paulo', paisIso: 'BRA', uf: 'SP', lat: -23.56, lon: -46.65 },
      geocodificar: false,
    });
  });
  it('patrimônio: pede geocodificação', () => {
    expect(planoMarcacao(col({}), { id: '1', nome: 'x', lat: 0, lon: 0, paises: ['EGY'] })).toEqual({ paisIso: 'EGY', geocodificar: true });
  });
  it('região em vários países: não marca país nem cidade', () => {
    const andes = { id: 'andes', nome: 'Andes', lat: 0, lon: 0, paises: ['ARG', 'CHL', 'PER'] };
    expect(planoMarcacao(col({ adicionaCidade: false }), andes)).toEqual({ paisIso: undefined, geocodificar: false });
  });
});

describe('Minha casa e extremos', () => {
  const c = (nome: string, lat: number, lon: number): Cidade => ({ id: nome, nome, paisIso: 'BRA', lat, lon });
  const araras = c('Araras', -22.36, -47.38);
  const rio = c('Rio', -22.91, -43.17);
  const roma = c('Roma', 41.9, 12.5);
  const tokyo = c('Tóquio', 35.68, 139.69);

  it('acha as cidades dos extremos', () => {
    const e = extremos([araras, rio, roma, tokyo])!;
    expect([e.norte.nome, e.sul.nome, e.leste.nome, e.oeste.nome]).toEqual(['Roma', 'Rio', 'Tóquio', 'Araras']);
    expect(extremos([])).toBeNull();
  });

  it('mais longe de casa e km de ida e volta, sem contar a própria casa', () => {
    const r = resumoCasa(araras, [araras, rio, tokyo]);
    expect(r.maisLonge?.cidade.nome).toBe('Tóquio');
    expect(r.cidades).toBe(2);
    const esperado = 2 * (r.maisLonge!.km + resumoCasa(araras, [rio]).maisLonge!.km);
    expect(r.totalKm).toBe(Math.round(esperado));
  });

  it('expande a coleção só quando pedido', () => {
    const item = (id: string) => ({ id, nome: id, lat: 0, lon: 0, paises: ['BRA'] });
    const museus: Colecao = { id: 'm', titulo: '', icone: '', cor: '#000', descricao: '', fonte: '', itens: [item('a')], extra: { rotulo: '', descricao: '', itens: [item('b')] } };
    expect(colecaoAtiva(museus, false).itens.map((i) => i.id)).toEqual(['a']);
    expect(colecaoAtiva(museus, true).itens.map((i) => i.id)).toEqual(['a', 'b']);
  });
});

describe('formatarPessoas', () => {
  it('escreve a população por extenso', () => {
    expect(formatarPessoas(7632252811)).toBe('7,63 bilhões');
    expect(formatarPessoas(211049527)).toBe('211 milhões');
    expect(formatarPessoas(1300000)).toBe('1 milhão');
    expect(formatarPessoas(53000)).toBe('53 mil');
    expect(formatarPessoas(825)).toBe('825');
  });
});
