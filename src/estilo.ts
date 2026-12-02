import { StyleSheet } from 'react-native';

// Interface para idosos: fonte >= 18, botões >= 48 dp, bom contraste.
export const COR = { fundo: '#FFFFFF', texto: '#1A1A1A', principal: '#0B5394', visitado: '#E69138', perigo: '#B00020' };

export const estilo = StyleSheet.create({
  tela: { flex: 1, backgroundColor: COR.fundo, padding: 16 },
  titulo: { fontSize: 26, fontWeight: 'bold', color: COR.texto, marginBottom: 12 },
  texto: { fontSize: 20, color: COR.texto, lineHeight: 28 },
  textoPequeno: { fontSize: 18, color: '#444' },
  botao: { minHeight: 48, minWidth: 48, paddingHorizontal: 16, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  textoBotao: { fontSize: 18, color: '#FFFFFF', fontWeight: 'bold' },
});
