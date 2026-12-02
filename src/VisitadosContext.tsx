import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { alternarVisitado } from './stats';

const CHAVE = '@meumundo/visitados';

interface Valor {
  visitados: string[]; // códigos ISO alfa-3
  alternar: (iso: string) => void;
}

const Contexto = createContext<Valor>({ visitados: [], alternar: () => {} });

/** Guarda os países visitados e salva no AsyncStorage (RF05). */
export function VisitadosProvider({ children }: { children: ReactNode }) {
  const [visitados, setVisitados] = useState<string[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((txt) => txt && setVisitados(JSON.parse(txt)))
      .finally(() => setCarregado(true));
  }, []);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE, JSON.stringify(visitados));
  }, [visitados, carregado]);

  const alternar = (iso: string) => setVisitados((v) => alternarVisitado(v, iso));
  return <Contexto.Provider value={{ visitados, alternar }}>{children}</Contexto.Provider>;
}

export const useVisitados = () => useContext(Contexto);
