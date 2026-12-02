import { Alert } from 'react-native';
import dados from './data/paises.json';
import { Pais } from './types';

export const PAISES = dados as Pais[];
const porIso = new Map(PAISES.map((p) => [p.iso, p]));
export const nomeDoPais = (iso: string) => porIso.get(iso)?.nome ?? iso;

/** Pergunta antes de qualquer exclusão. */
export function confirmar(titulo: string, mensagem: string, aoConfirmar: () => void) {
  Alert.alert(titulo, mensagem, [
    { text: 'Não', style: 'cancel' },
    { text: 'Sim, tirar', style: 'destructive', onPress: aoConfirmar },
  ]);
}

/** Confirmação para desmarcar um país (avisa se as cidades dele também saem). */
export function confirmarRemocao(iso: string, qtdCidades: number, remover: () => void) {
  const extra = qtdCidades ? ` As ${qtdCidades} cidade(s) desse país também sairão da lista.` : '';
  confirmar('Desmarcar país', `Você quer tirar ${nomeDoPais(iso)} da sua lista de viagens?${extra}`, remover);
}
