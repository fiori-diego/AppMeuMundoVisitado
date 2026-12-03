import { describe, expect, it } from '@jest/globals';
import { agruparPorDecada, entradasDaLinhaDoTempo, rotuloDecada } from '../../linhaDoTempo';
import { Cidade } from '../../types';

describe('linha do tempo', () => {
  it('rótulos das décadas', () => {
    expect(rotuloDecada(1970)).toBe('Anos 70');
    expect(rotuloDecada(2000)).toBe('Anos 2000');
    expect(rotuloDecada(2010)).toBe('Anos 2010');
  });

  it('agrupa por década em ordem e separa os sem ano', () => {
    const r = agruparPorDecada([
      { alvo: 'a', titulo: 'Roma', ano: 2005 },
      { alvo: 'b', titulo: 'Araras', ano: 1975 },
      { alvo: 'c', titulo: 'Lisboa', ano: 1998 },
      { alvo: 'd', titulo: 'Porto', ano: 1991 },
      { alvo: 'e', titulo: 'Cairo' },
    ]);
    expect(r.decadas.map((d) => [d.rotulo, d.itens.map((i) => i.titulo)])).toEqual([
      ['Anos 70', ['Araras']],
      ['Anos 90', ['Porto', 'Lisboa']],
      ['Anos 2000', ['Roma']],
    ]);
    expect(r.semAno.map((e) => e.titulo)).toEqual(['Cairo']);
  });

  it('usa o ano da lembrança antes do ano do CSV', () => {
    const cidade: Cidade = { id: '7', nome: 'Araras', paisIso: 'BRA', ano: 1975, lat: 0, lon: 0 };
    const e = entradasDaLinhaDoTempo(
      ['PRT'],
      [cidade],
      ['museus:masp'],
      { 'cidade:7': { alvo: 'cidade:7', ano: 1980, texto: 'Casamento' }, 'pais:PRT': { alvo: 'pais:PRT', ano: 1998 } },
      (iso) => ({ PRT: 'Portugal', BRA: 'Brasil' })[iso] ?? iso,
      () => 'MASP',
    );
    expect(e).toEqual([
      { alvo: 'pais:PRT', titulo: 'Portugal', ano: 1998, texto: undefined, foto: undefined },
      { alvo: 'cidade:7', titulo: 'Araras (Brasil)', ano: 1980, texto: 'Casamento', foto: undefined },
      { alvo: 'lugar:museus:masp', titulo: 'MASP', ano: undefined, texto: undefined, foto: undefined },
    ]);
  });
});
