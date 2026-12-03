// Testes de DADOS das coleções (v2, v3 e v5): todo JSON de src/data/colecoes segue o mesmo
// contrato (ADR 0009). Uma coleção nova que esquecer um campo quebra aqui, não no celular.
import { describe, expect, it } from '@jest/globals';
import { COLECOES } from '../../colecoes';
import paises from '../../data/paises.json';
import { Pais } from '../../types';

const isos = new Set((paises as Pais[]).map((p) => p.iso));
const base = (paises as Pais[]).filter((p) => p.base195).map((p) => p.iso);

describe.each(COLECOES.map((c) => [c.id, c] as const))('coleção %s', (_id, c) => {
  const itens = [...c.itens, ...(c.extra?.itens ?? [])];

  it('tem título, ícone, fonte e uma cor #RRGGBB para o mapa', () => {
    expect(c.titulo && c.icone && c.fonte && c.descricao).toBeTruthy();
    expect(c.cor).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it('ids únicos', () => {
    expect(new Set(itens.map((i) => i.id)).size).toBe(itens.length);
  });

  it('coordenadas válidas e países conhecidos', () => {
    const ruins = itens.filter(
      (i) => !(Math.abs(i.lat) <= 90 && Math.abs(i.lon) <= 180) || !i.paises.length || i.paises.some((p) => !isos.has(p)),
    );
    expect(ruins.map((i) => i.id)).toEqual([]);
  });
});

describe('tamanhos combinados com a turma', () => {
  const col = (id: string) => COLECOES.find((c) => c.id === id)!;
  it('v2: 7 maravilhas e mais de 1.200 patrimônios da UNESCO', () => {
    expect(col('maravilhas').itens).toHaveLength(7);
    expect(col('unesco').itens.length).toBeGreaterThan(1200);
  });
  it('v4: museus 50 + 50 extras', () => {
    expect(col('museus').itens).toHaveLength(50);
    expect(col('museus').extra?.itens).toHaveLength(50);
  });
  it('v5: todos os 195 países têm de 1 a 20 pontos turísticos', () => {
    const t = col('turismo').itens;
    const qtd = base.map((iso) => t.filter((i) => i.paises[0] === iso).length);
    expect(base.filter((_, k) => qtd[k] === 0)).toEqual([]);
    expect(Math.max(...qtd)).toBeLessThanOrEqual(20);
  });
});
