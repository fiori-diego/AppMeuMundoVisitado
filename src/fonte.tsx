import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { COR, criarEstilo, ESCALAS } from './estilo';

const CHAVE = '@meumundo/fonte';
const Contexto = createContext({ nivel: 0, mudar: (_delta: number) => {} });

/** Guarda o tamanho de letra escolhido (A+/A-) e salva no aparelho. */
export function FonteProvider({ children }: { children: ReactNode }) {
  const [nivel, setNivel] = useState(0);
  useEffect(() => {
    AsyncStorage.getItem(CHAVE).then((v) => v && setNivel(Number(v)));
  }, []);
  const mudar = (delta: number) =>
    setNivel((n) => {
      const novo = Math.min(ESCALAS.length - 1, Math.max(0, n + delta));
      AsyncStorage.setItem(CHAVE, String(novo));
      return novo;
    });
  return <Contexto.Provider value={{ nivel, mudar }}>{children}</Contexto.Provider>;
}

/** Estilos já no tamanho de letra escolhido. Use dentro dos componentes: const estilo = useEstilo(); */
export function useEstilo() {
  const { nivel } = useContext(Contexto);
  return useMemo(() => criarEstilo(ESCALAS[nivel]), [nivel]);
}

/** Botões A- e A+ do cabeçalho. */
export function BotoesFonte() {
  const { nivel, mudar } = useContext(Contexto);
  const botao = (rotulo: string, delta: number, dica: string, desabilitado: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dica}
      disabled={desabilitado}
      onPress={() => mudar(delta)}
      style={{ minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center', opacity: desabilitado ? 0.35 : 1 }}
    >
      <Text style={{ fontSize: 22, fontWeight: 'bold', color: COR.principal }}>{rotulo}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', marginRight: 8 }}>
      {botao('A-', -1, 'Diminuir as letras', nivel === 0)}
      {botao('A+', 1, 'Aumentar as letras', nivel === ESCALAS.length - 1)}
    </View>
  );
}
