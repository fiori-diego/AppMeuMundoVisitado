import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { alternarVisitado, cidadeProxima, juntarPaises, ufsVisitadas } from './stats';
import { apagarFoto } from './fotos';
import { Cidade, Lembranca } from './types';

const CHAVE_PAISES = '@meumundo/visitados'; // mesma chave do nível Bronze
const CHAVE_CIDADES = '@meumundo/cidades';
const CHAVE_UFS = '@meumundo/ufs';
const CHAVE_LUGARES = '@meumundo/lugares';
const CHAVE_LEMBRANCAS = '@meumundo/lembrancas';
const CHAVE_PREFERENCIAS = '@meumundo/preferencias';

interface Valor {
  visitados: string[]; // códigos ISO alfa-3
  cidades: Cidade[];
  ufs: string[]; // UFs marcadas por toque no mapa
  alternar: (iso: string) => void; // desmarcar um país também tira as cidades dele
  alternarUF: (sigla: string) => void; // desmarcar uma UF também tira as cidades dela
  adicionarUFs: (siglas: string[]) => void; // marca o Brasil
  lugares: string[]; // lugares de coleções marcados, chave "colecao:id"
  marcarLugar: (chave: string, paisIso?: string, cidade?: Omit<Cidade, 'id'>) => boolean; // true se a cidade foi adicionada
  desmarcarLugar: (chave: string) => void; // não mexe em cidades nem países
  adicionarLugares: (chaves: string[]) => void;
  lembrancas: Record<string, Lembranca>; // por alvo: "pais:BRA", "cidade:<id>", "lugar:<chave>"
  salvarLembranca: (l: Lembranca) => void;
  apagarLembranca: (alvo: string) => void; // apaga também a foto copiada
  casaId?: string; // id da cidade "Minha casa"
  definirCasa: (id?: string) => void;
  expandidas: string[]; // coleções com os itens extras ligados (ex.: "museus" -> 100 museus)
  alternarExpansao: (colecaoId: string) => void;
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
  const [ufs, setUfs] = useState<string[]>([]);
  const [lugares, setLugares] = useState<string[]>([]);
  const [lembrancas, setLembrancas] = useState<Record<string, Lembranca>>({});
  const [prefs, setPrefs] = useState<{ casaId?: string; expandidas: string[] }>({ expandidas: [] });
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet([CHAVE_PAISES, CHAVE_CIDADES, CHAVE_UFS, CHAVE_LUGARES, CHAVE_LEMBRANCAS, CHAVE_PREFERENCIAS])
      .then(([[, p], [, c], [, u], [, l], [, m], [, pr]]) => {
        if (pr) setPrefs({ expandidas: [], ...JSON.parse(pr) });
        if (m) setLembrancas(JSON.parse(m));
        if (l) setLugares(JSON.parse(l));
        if (p) setVisitados(JSON.parse(p));
        if (c) setCidades(JSON.parse(c));
        if (u) setUfs(JSON.parse(u));
      })
      .finally(() => setCarregado(true));
  }, []);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_PAISES, JSON.stringify(visitados));
  }, [visitados, carregado]);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_CIDADES, JSON.stringify(cidades));
  }, [cidades, carregado]);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_UFS, JSON.stringify(ufs));
  }, [ufs, carregado]);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_LUGARES, JSON.stringify(lugares));
  }, [lugares, carregado]);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_LEMBRANCAS, JSON.stringify(lembrancas));
  }, [lembrancas, carregado]);

  useEffect(() => {
    if (carregado) AsyncStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(prefs));
  }, [prefs, carregado]);

  const valor: Valor = {
    visitados,
    cidades,
    ufs,
    alternar: (iso) => {
      if (visitados.includes(iso)) {
        setCidades((c) => c.filter((x) => x.paisIso !== iso));
        if (iso === 'BRA') setUfs([]);
      }
      setVisitados((v) => alternarVisitado(v, iso));
    },
    alternarUF: (sigla) => {
      if (ufsVisitadas(cidades, ufs).includes(sigla)) {
        setUfs((u) => u.filter((x) => x !== sigla));
        setCidades((c) => c.filter((x) => !(x.paisIso === 'BRA' && x.uf === sigla)));
      } else {
        setUfs((u) => [...u, sigla]);
        setVisitados((v) => juntarPaises(v, ['BRA']));
      }
    },
    adicionarUFs: (siglas) => {
      if (!siglas.length) return;
      setUfs((u) => [...new Set([...u, ...siglas])]);
      setVisitados((v) => juntarPaises(v, ['BRA']));
    },
    adicionarPaises: (isos) => setVisitados((v) => juntarPaises(v, isos)),
    adicionarCidades: (novas) => {
      setCidades((c) => [...c, ...novas.map((n) => ({ ...n, id: novoId() }))]);
      setVisitados((v) => juntarPaises(v, novas.map((n) => n.paisIso)));
    },
    removerCidade: (id) => setCidades((c) => c.filter((x) => x.id !== id)),
    lugares,
    marcarLugar: (chave, paisIso, cidade) => {
      setLugares((l) => [...new Set([...l, chave])]);
      if (paisIso) setVisitados((v) => juntarPaises(v, [paisIso]));
      // Só adiciona a cidade se ainda não houver uma cidade marcada a até 10 km.
      if (!cidade || cidadeProxima(cidades, cidade.lat, cidade.lon, 10)) return false;
      valor.adicionarCidades([cidade]);
      return true;
    },
    desmarcarLugar: (chave) => setLugares((l) => l.filter((x) => x !== chave)),
    adicionarLugares: (chaves) => setLugares((l) => [...new Set([...l, ...chaves])]),
    lembrancas,
    salvarLembranca: (l) => {
      const antiga = lembrancas[l.alvo]?.foto;
      if (antiga && antiga !== l.foto) apagarFoto(antiga); // trocou a foto: apaga a anterior
      setLembrancas((m) => ({ ...m, [l.alvo]: l }));
    },
    apagarLembranca: (alvo) => {
      apagarFoto(lembrancas[alvo]?.foto);
      setLembrancas(({ [alvo]: _, ...resto }) => resto);
    },
    casaId: prefs.casaId,
    definirCasa: (id) => setPrefs((p) => ({ ...p, casaId: id })),
    expandidas: prefs.expandidas,
    alternarExpansao: (id) =>
      setPrefs((p) => ({ ...p, expandidas: p.expandidas.includes(id) ? p.expandidas.filter((x) => x !== id) : [...p.expandidas, id] })),
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useVisitados = () => useContext(Contexto);
