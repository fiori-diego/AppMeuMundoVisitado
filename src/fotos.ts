import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

/**
 * Abre a galeria e copia a foto escolhida para a pasta do app (Paths.document/lembrancas),
 * para ela continuar disponível mesmo se for apagada da galeria. Devolve o caminho ou null.
 */
export async function escolherFoto(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  if (r.canceled) return null;
  const pasta = new Directory(Paths.document, 'lembrancas');
  pasta.create({ intermediates: true, idempotent: true });
  const destino = new File(pasta, `foto-${Date.now()}.jpg`);
  await new File(r.assets[0].uri).copy(destino);
  return destino.uri;
}

/** Apaga uma foto copiada pelo app (ignora se já não existir). */
export function apagarFoto(uri?: string) {
  if (!uri) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // nada a fazer
  }
}
