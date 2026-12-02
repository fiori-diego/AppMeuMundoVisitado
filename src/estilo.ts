import { StyleSheet } from 'react-native';

// Interface para idosos: fonte >= 18, botões >= 48 dp, bom contraste.
export const COR = { fundo: '#FFFFFF', texto: '#1A1A1A', principal: '#0B5394', visitado: '#E69138', perigo: '#B00020' };

/** Tamanhos de letra que a pessoa escolhe no botão A+/A- (1 = normal). */
export const ESCALAS = [1, 1.2, 1.4, 1.6];

/** Cria os estilos multiplicando os tamanhos de letra pela escala escolhida. */
export function criarEstilo(escala = 1) {
  const f = (n: number) => Math.round(n * escala);
  return StyleSheet.create({
    tela: { flex: 1, backgroundColor: COR.fundo, padding: 16 },
    titulo: { fontSize: f(26), fontWeight: 'bold', color: COR.texto, marginBottom: 12 },
    texto: { fontSize: f(20), color: COR.texto, lineHeight: f(28) },
    textoPequeno: { fontSize: f(18), color: '#444', lineHeight: f(25) },
    botao: { minHeight: 48, minWidth: 48, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
    textoBotao: { fontSize: f(18), color: '#FFFFFF', fontWeight: 'bold', textAlign: 'center' },
    campo: { fontSize: f(20), minHeight: 52, borderWidth: 2, borderColor: COR.principal, borderRadius: 8, paddingHorizontal: 12 },
  });
}
