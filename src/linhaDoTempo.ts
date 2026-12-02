import { Cidade, Decada, EntradaTempo, Lembranca } from './types';

/** "Anos 70", "Anos 80"... e "Anos 2000", "Anos 2010" a partir de 2000. */
export function rotuloDecada(decada: number): string {
  return decada < 2000 ? `Anos ${decada % 100}` : `Anos ${decada}`;
}

/** Agrupa as entradas por década, em ordem de ano; as sem ano ficam separadas. */
export function agruparPorDecada(entradas: EntradaTempo[]): { decadas: Decada[]; semAno: EntradaTempo[] } {
  const grupos = new Map<number, EntradaTempo[]>();
  const semAno: EntradaTempo[] = [];
  for (const e of entradas) {
    if (e.ano === undefined) {
      semAno.push(e);
      continue;
    }
    const d = Math.floor(e.ano / 10) * 10;
    grupos.set(d, [...(grupos.get(d) ?? []), e]);
  }
  const decadas = [...grupos.entries()]
    .sort(([a], [b]) => a - b)
    .map(([decada, itens]) => ({
      decada,
      rotulo: rotuloDecada(decada),
      itens: itens.sort((a, b) => a.ano! - b.ano! || a.titulo.localeCompare(b.titulo, 'pt')),
    }));
  return { decadas, semAno };
}

/**
 * Monta as entradas da linha do tempo: cada país, cidade e lugar marcado, com o ano e a lembrança.
 * O ano da lembrança tem prioridade; para cidades, vale também o ano do CSV.
 */
export function entradasDaLinhaDoTempo(
  visitados: string[],
  cidades: Cidade[],
  lugares: string[],
  lembrancas: Record<string, Lembranca>,
  nomeDoPais: (iso: string) => string,
  nomeDoLugar: (chave: string) => string,
): EntradaTempo[] {
  const entrada = (alvo: string, titulo: string, anoPadrao?: number): EntradaTempo => {
    const l = lembrancas[alvo];
    return { alvo, titulo, ano: l?.ano ?? anoPadrao, texto: l?.texto, foto: l?.foto };
  };
  return [
    ...visitados.map((iso) => entrada(`pais:${iso}`, nomeDoPais(iso))),
    ...cidades.map((c) => entrada(`cidade:${c.id}`, `${c.nome} (${nomeDoPais(c.paisIso)})`, c.ano)),
    ...lugares.map((ch) => entrada(`lugar:${ch}`, nomeDoLugar(ch))),
  ];
}
