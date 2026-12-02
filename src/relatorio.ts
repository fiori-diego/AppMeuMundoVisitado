import { COLECOES } from './colecoes';
import BERCOS from './data/bercos.json';
import UFS from './data/ufs.json';
import {
  formatarPercentual as pct,
  resumoBercos,
  resumoHemisferios,
  resumoColecao,
  resumoMundo,
  resumoPorContinente,
  resumoSoma,
  resumoUFs,
  separarBase,
} from './stats';
import { Cidade, Pais } from './types';

/** Calcula todos os indicadores do relatório de uma vez (função pura). */
export function calcularRelatorio(paises: Pais[], visitados: string[], cidades: Cidade[], ufsMarcadas: string[], lugares: string[] = []) {
  const nome = new Map(paises.map((p) => [p.iso, p.nome]));
  return {
    mundo: resumoMundo(paises, visitados),
    foraDaBase: separarBase(paises, visitados).fora.map((iso) => nome.get(iso) ?? iso),
    continentes: resumoPorContinente(paises, visitados),
    territorio: resumoSoma(paises, visitados, 'area'),
    populacao: resumoSoma(paises, visitados, 'populacao'),
    ufs: resumoUFs(cidades, UFS, ufsMarcadas),
    bercos: resumoBercos(BERCOS, visitados, (iso) => nome.get(iso) ?? iso),
    colecoes: COLECOES.map((c) => resumoColecao(c, lugares, cidades)),
    hemisferios: resumoHemisferios(cidades),
  };
}

export type Relatorio = ReturnType<typeof calcularRelatorio>;

/** Texto simples do relatório, para compartilhar (WhatsApp, e-mail...). */
export function textoRelatorio(r: Relatorio): string {
  const lista = (itens: { nome: string; conta: boolean }[]) =>
    itens.filter((i) => i.conta).map((i) => i.nome).join(', ') || 'nenhum ainda';
  return [
    '🌍 Meu Mundo Visitado',
    '',
    `Conheço ${r.mundo.visitados} dos ${r.mundo.base} países do mundo (${pct(r.mundo.percentual)}).`,
    ...(r.foraDaBase.length ? [`E também: ${r.foraDaBase.join(', ')}.`] : []),
    `Esses países somam ${pct(r.territorio.percentual)} das terras do mundo e lá vivem ${pct(r.populacao.percentual)} das pessoas.`,
    `Estados do Brasil: ${r.ufs.visitados} de ${r.ufs.base} (${pct(r.ufs.percentual)}).`,
    '',
    'Por continente:',
    ...r.continentes.map((c) => `• ${c.continente}: ${c.visitados} de ${c.base} (${pct(c.percentual)})`),
    '',
    `Berços da civilização: ${r.bercos.visitados} de ${r.bercos.base} – ${lista(r.bercos.itens)}.`,
    ...r.colecoes.map((c) =>
      c.base <= 20
        ? `${c.titulo}: ${c.visitados} de ${c.base} – ${lista(c.itens)}.`
        : `${c.titulo}: ${c.visitados} de ${c.base} (${pct(c.percentual)}).`,
    ),
    `Hemisférios: ${r.hemisferios.visitados} de 4.`,
    '',
    'Base: 195 países (193 da ONU + Vaticano e Palestina). Mapa © OpenStreetMap contributors.',
  ].join('\n');
}

/**
 * Prepara o texto do relatório para ser lido em voz alta: tira emojis e marcadores,
 * troca "%" por "por cento" e junta as linhas com pausas.
 */
export function paraFala(texto: string): string {
  return texto
    .replace(/\p{Extended_Pictographic}|️/gu, '')
    .replace(/•/g, '')
    .replace(/ – /g, ': ')
    .replace(/%/g, ' por cento')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('. ')
    .replace(/:\./g, ':')
    .replace(/\.\./g, '.');
}
