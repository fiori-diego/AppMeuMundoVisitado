import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { alternarVisitado, juntarPaises } from './stats';
import { Cidade } from './types';

const CHAVE_PAISES = '@meumundo/visitados'; // mesma chave do nível Bronze
const CHAVE_CIDADES = '@meumundo/cidades';

interface Valor {
  visitados: string[]; // códigos ISO alfa-3
  cidades: Cidade[];
  alternar: (iso: string) => void; // desmarcar um país também tira as cidades dele
  adicionarPaises: (isos: string[]) => void;
  adicionarCidades: (novas: Omit<Cidade, 'id'>[]) => void; // marca o país de cada cidade
  removerCidade: (id: string) => void;
}

const Contexto = createContext<Valor>({} as Valor);
let contador = 0;
const novoId = () => `${Date.now()}-${contador++}`;

/** Guarda países e cidades visitados e salva no AsyncStorage (RF05). */
export function VisitadosProvider({ children }: { children: ReactNode }) {
  const [visitados, setVisitados] = useState<string[]>([]);
  const [cidades, setCidades] = useState<Cidade[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet([CHAVE_PAISES, CHAVE_CIDADES])
      .then(([[, p], [, c]]) => {
        if (p) setVisitados(JSON.parse(p));
        if (c) setCidades(JSON.parse(c));
      })
      .finally(() => setCarregado(true));
  }, []);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_PAISES, JSON.stringify(visitados));
  }, [visitados, carregado]);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_CIDADES, JSON.stringify(cidades));
  }, [cidades, carregado]);

  const valor: Valor = {
    visitados,
    cidades,
    alternar: (iso) => {
      if (visitados.includes(iso)) setCidades((c) => c.filter((x) => x.paisIso !== iso));
      setVisitados((v) => alternarVisitado(v, iso));
    },
    adicionarPaises: (isos) => setVisitados((v) => juntarPaises(v, isos)),
    adicionarCidades: (novas) => {
      setCidades((c) => [...c, ...novas.map((n) => ({ ...n, id: novoId() }))]);
      setVisitados((v) => juntarPaises(v, novas.map((n) => n.paisIso)));
    },
    removerCidade: (id) => setCidades((c) => c.filter((x) => x.id !== id)),
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useVisitados = () => useContext(Contexto);
