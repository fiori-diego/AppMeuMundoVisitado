import { Alert } from 'react-native';
import dados from './data/paises.json';
import { Pais } from './types';

export const PAISES = dados as Pais[];
const porIso = new Map(PAISES.map((p) => [p.iso, p]));
export const nomeDoPais = (iso: string) => porIso.get(iso)?.nome ?? iso;

/** Pergunta antes de desmarcar/remover (exclusão sempre com confirmação). */
export function confirmarRemocao(iso: string, remover: () => void) {
  Alert.alert('Desmarcar país', `Você quer tirar ${nomeDoPais(iso)} da sua lista de viagens?`, [
    { text: 'Não', style: 'cancel' },
    { text: 'Sim, tirar', style: 'destructive', onPress: remover },
  ]);
}
