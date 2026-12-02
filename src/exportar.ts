import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';

/** Salva o CSV no cache do app e abre a janela de compartilhar (Drive, e-mail, WhatsApp...). */
export async function exportarCsv(conteudo: string): Promise<void> {
  const arquivo = new File(Paths.cache, 'minhas_viagens.csv');
  arquivo.create({ overwrite: true });
  await arquivo.write(conteudo);
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartilhamento indisponível neste aparelho');
  await Sharing.shareAsync(arquivo.uri, { mimeType: 'text/csv', dialogTitle: 'Enviar minhas viagens', UTI: 'public.comma-separated-values-text' });
}

/** Compartilha o relatório como texto. */
export async function compartilharTexto(texto: string): Promise<void> {
  await Share.share({ message: texto, title: 'Meu Mundo Visitado' });
}
