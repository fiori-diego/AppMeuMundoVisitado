import { useState } from 'react';
import { View } from 'react-native';
import { Botao } from '../componentes';
import { COR } from '../estilo';
import BuscaCidade from './BuscaCidade';
import ColecoesView from './ColecoesView';

/** Aba "Lugares": adicionar cidade pelo nome ou marcar lugares das coleções. */
export default function AdicionarScreen() {
  const [modo, setModo] = useState<'colecoes' | 'cidade'>('colecoes');
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Botao texto="🏛️ Coleções" onPress={() => setModo('colecoes')} cor={modo === 'colecoes' ? COR.principal : '#777'} />
        </View>
        <View style={{ flex: 1 }}>
          <Botao texto="🔍 Cidade" onPress={() => setModo('cidade')} cor={modo === 'cidade' ? COR.principal : '#777'} dica="Buscar cidade" />
        </View>
      </View>
      {modo === 'colecoes' ? <ColecoesView /> : <BuscaCidade />}
    </View>
  );
}
