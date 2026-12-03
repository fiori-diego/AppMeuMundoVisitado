import cordilheiras from './data/colecoes/cordilheiras.json';
import cumes from './data/colecoes/cumes.json';
import desertos from './data/colecoes/desertos.json';
import maravilhas from './data/colecoes/maravilhas.json';
import capitais from './data/colecoes/capitais.json';
import museusExtra from './data/colecoes/museus-extra.json';
import museus from './data/colecoes/museus.json';
import naturais from './data/colecoes/naturais.json';
import turismo from './data/colecoes/turismo.json';
import unesco from './data/colecoes/unesco.json';
import { chaveLugar } from './stats';
import { Colecao, ItemColecao } from './types';

/** Para criar uma coleção nova, basta um JSON em src/data/colecoes e incluí-lo aqui. */
export const COLECOES = [
  maravilhas,
  naturais,
  cumes,
  cordilheiras,
  desertos,
  { ...museus, extra: museusExtra }, // "Ver os 100 museus": os 50 extras ficam em outro JSON
  capitais,
  turismo, // até 20 pontos turísticos por país (Wikidata)
  unesco,
] as Colecao[];

const porChave = new Map<string, { colecao: Colecao; item: ItemColecao }>();
for (const colecao of COLECOES)
  for (const item of [...colecao.itens, ...(colecao.extra?.itens ?? [])])
    porChave.set(chaveLugar(colecao.id, item.id), { colecao, item });

/** Acha um lugar pela chave "colecao:id". */
export const lugarPorChave = (chave: string) => porChave.get(chave);
