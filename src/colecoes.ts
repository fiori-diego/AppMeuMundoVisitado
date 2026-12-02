import cordilheiras from './data/colecoes/cordilheiras.json';
import cumes from './data/colecoes/cumes.json';
import desertos from './data/colecoes/desertos.json';
import maravilhas from './data/colecoes/maravilhas.json';
import museus from './data/colecoes/museus.json';
import naturais from './data/colecoes/naturais.json';
import unesco from './data/colecoes/unesco.json';
import { chaveLugar } from './stats';
import { Colecao, ItemColecao } from './types';

/** Para criar uma coleção nova, basta um JSON em src/data/colecoes e incluí-lo aqui. */
export const COLECOES = [maravilhas, naturais, cumes, cordilheiras, desertos, museus, unesco] as Colecao[];

const porChave = new Map<string, { colecao: Colecao; item: ItemColecao }>();
for (const colecao of COLECOES) for (const item of colecao.itens) porChave.set(chaveLugar(colecao.id, item.id), { colecao, item });

/** Acha um lugar pela chave "colecao:id". */
export const lugarPorChave = (chave: string) => porChave.get(chave);
