import BERCOS from './data/bercos.json';
import MARAVILHAS from './data/maravilhas.json';
import UFS from './data/ufs.json';
import {
  formatarPercentual as pct,
  resumoBercos,
  resumoHemisferios,
  resumoMaravilhas,
  resumoMundo,
  resumoPorContinente,
  resumoSoma,
  resumoUFs,
} from './stats';
import { Cidade, Pais } from './types';

/** Calcula todos os indicadores do relatório de uma vez (função pura). */
export function calcularRelatorio(paises: Pais[], visitados: string[], cidades: Cidade[], ufsMarcadas: string[]) {
  const nome = new Map(paises.map((p) => [p.iso, p.nome]));
  return {
    mundo: resumoMundo(paises, visitados),
    continentes: resumoPorContinente(paises, visitados),
    territorio: resumoSoma(paises, visitados, 'area'),
    populacao: resumoSoma(paises, visitados, 'populacao'),
    ufs: resumoUFs(cidades, UFS, ufsMarcadas),
    bercos: resumoBercos(BERCOS, visitados, (iso) => nome.get(iso) ?? iso),
    maravilhas: resumoMaravilhas(MARAVILHAS, cidades),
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
    `Esses países somam ${pct(r.territorio.percentual)} das terras do mundo e lá vivem ${pct(r.populacao.percentual)} das pessoas.`,
    `Estados do Brasil: ${r.ufs.visitados} de ${r.ufs.base} (${pct(r.ufs.percentual)}).`,
    '',
    'Por continente:',
    ...r.continentes.map((c) => `• ${c.continente}: ${c.visitados} de ${c.base} (${pct(c.percentual)})`),
    '',
    `Berços da civilização: ${r.bercos.visitados} de ${r.bercos.base} – ${lista(r.bercos.itens)}.`,
    `Maravilhas do mundo: ${r.maravilhas.visitados} de ${r.maravilhas.base} – ${lista(r.maravilhas.itens)}.`,
    `Hemisférios: ${r.hemisferios.visitados} de 4.`,
    '',
    'Base: 195 países (193 da ONU + Vaticano e Palestina). Mapa © OpenStreetMap contributors.',
  ].join('\n');
}
