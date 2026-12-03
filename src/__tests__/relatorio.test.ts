import { describe, expect, it } from '@jest/globals';
import paises from '../data/paises.json';
import { calcularRelatorio, paraFala, textoRelatorio } from '../relatorio';
import { Cidade, Pais } from '../types';

describe('relatório completo', () => {
  const rio: Cidade = { id: '1', nome: 'Rio de Janeiro', paisIso: 'BRA', uf: 'RJ', lat: -22.9068, lon: -43.1729 };
  const r = calcularRelatorio(paises as Pais[], ['BRA', 'EGY'], [rio], ['SP'], ['unesco:89', 'cumes:everest']);

  it('usa as listas de referência do projeto', () => {
    expect(r.bercos.base).toBe(6);
    expect(r.bercos.itens.find((b) => b.conta)?.motivo).toBe('Egito');
    const col = (id: string) => r.colecoes.find((c) => c.id === id)!;
    expect(col('maravilhas')).toMatchObject({ base: 7, visitados: 1 }); // Cristo Redentor, pela cidade do Rio
    expect(col('cumes').visitados).toBe(1);
    expect(col('naturais').base).toBe(7);
    expect(col('unesco').base).toBeGreaterThan(1200);
    // Cairo histórico (marcado) + Cais do Valongo e Floresta da Tijuca (a menos de 10 km do Rio)
    expect(col('unesco').itens.filter((i) => i.conta).map((i) => i.nome).sort()).toEqual(['Cairo histórico', 'Cais do Valongo', 'Floresta da Tijuca']);
    expect(r.ufs.visitados).toBe(2); // SP (toque) + RJ (cidade)
  });

  it('gera um texto para compartilhar', () => {
    const t = textoRelatorio(r);
    expect(t).toContain('Conheço 2 dos 195 países do mundo (1,0%).');
    expect(t).not.toContain('E também');
    const comTerritorio = textoRelatorio(calcularRelatorio(paises as Pais[], ['BRA', 'GRL'], [], []));
    expect(comTerritorio).toContain('Conheço 1 dos 195');
    expect(comTerritorio).toContain('E também: Groenlândia.');
    expect(t).toContain('Maravilhas do Mundo Moderno: 1 de 7 – Cristo Redentor.');
    expect(t).toMatch(/Patrimônios da UNESCO: 3 de \d+ \(0,2%\)\./);
  });
});

describe('paraFala', () => {
  it('tira emojis e marcadores e lê o símbolo de por cento', () => {
    expect(paraFala('🌍 Meu Mundo Visitado\n\nPor continente:\n• Europa: 3 de 44 (6,8%)\nMaravilhas: 1 de 7 – Cristo.')).toBe(
      'Meu Mundo Visitado. Por continente: Europa: 3 de 44 (6,8 por cento). Maravilhas: 1 de 7: Cristo.',
    );
  });
});

describe('pontos turísticos', () => {
  it('todos os 195 países têm ao menos um ponto turístico e os ids são únicos', () => {
    const turismo = require('../data/colecoes/turismo.json') as { itens: { id: string; paises: string[] }[] };
    const base = (paises as Pais[]).filter((p) => p.base195).map((p) => p.iso);
    const comLugar = new Set(turismo.itens.map((i) => i.paises[0]));
    expect(base.filter((iso) => !comLugar.has(iso))).toEqual([]);
    expect(new Set(turismo.itens.map((i) => i.id)).size).toBe(turismo.itens.length);
    expect(Math.max(...base.map((iso) => turismo.itens.filter((i) => i.paises[0] === iso).length))).toBeLessThanOrEqual(20);
  });
});
