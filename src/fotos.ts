import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

/** Reduz a foto para `largura` pixels (mantendo a proporção) e salva em JPEG. */
async function reduzir(uri: string, largura: number, base64 = false) {
  const imagem = await ImageManipulator.manipulate(uri).resize({ width: largura }).renderAsync();
  return imagem.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64 });
}

/**
 * Foto pequena em base64 (data URI) para colocar no álbum em PDF.
 * Fotos de celular têm vários MB; em base64 dentro do HTML, poucas já fazem o PDF falhar.
 */
export async function fotoParaAlbum(uri: string): Promise<string> {
  const r = await reduzir(uri, 800, true);
  return `data:image/jpeg;base64,${r.base64}`;
}

/**
 * Abre a galeria, reduz a foto para 1600 px de largura e guarda uma cópia na pasta do app
 * (Paths.document/lembrancas), para ela continuar disponível mesmo se for apagada da galeria.
 * Devolve o caminho ou null.
 */
export async function escolherFoto(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  if (r.canceled) return null;
  const pasta = new Directory(Paths.document, 'lembrancas');
  pasta.create({ intermediates: true, idempotent: true });
  const destino = new File(pasta, `foto-${Date.now()}.jpg`);
  const reduzida = await reduzir(r.assets[0].uri, 1600);
  await new File(reduzida.uri).copy(destino);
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
