import { describe, expect, it } from '@jest/globals';
import paises from '../data/paises.json';
import { calcularRelatorio, textoRelatorio } from '../relatorio';
import { Cidade, Pais } from '../types';

describe('relatório completo', () => {
  const rio: Cidade = { id: '1', nome: 'Rio de Janeiro', paisIso: 'BRA', uf: 'RJ', lat: -22.9068, lon: -43.1729 };
  const r = calcularRelatorio(paises as Pais[], ['BRA', 'EGY'], [rio], ['SP']);

  it('usa as listas de referência do projeto', () => {
    expect(r.bercos.base).toBe(6);
    expect(r.bercos.itens.find((b) => b.conta)?.motivo).toBe('Egito');
    expect(r.maravilhas.base).toBe(7);
    expect(r.maravilhas.visitados).toBe(1); // Cristo Redentor
    expect(r.ufs.visitados).toBe(2); // SP (toque) + RJ (cidade)
  });

  it('gera um texto para compartilhar', () => {
    const t = textoRelatorio(r);
    expect(t).toContain('Conheço 2 dos 195 países do mundo (1,0%).');
    expect(t).toContain('Maravilhas do mundo: 1 de 7 – Cristo Redentor.');
  });
});
