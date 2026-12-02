import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import { albumHtml, mapaSvg } from './album';
import mapa from './data/mapa.json';
import { Relatorio } from './relatorio';
import { Decada } from './types';

const MAX_FOTOS = 30; // limita o tamanho do PDF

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

/**
 * Álbum em PDF: monta o HTML (mapa em SVG, números e linha do tempo com fotos),
 * gera o PDF com expo-print e abre o compartilhar (imprimir, WhatsApp, e-mail...).
 */
export async function exportarAlbum(relatorio: Relatorio, visitados: string[], decadas: Decada[]): Promise<void> {
  const fotos: Record<string, string> = {};
  const comFoto = decadas.flatMap((d) => d.itens).filter((i) => i.foto).slice(0, MAX_FOTOS);
  for (const i of comFoto) {
    try {
      fotos[i.alvo] = `data:image/jpeg;base64,${await new File(i.foto!).base64()}`;
    } catch {
      // foto apagada: o álbum sai sem ela
    }
  }
  const data = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const html = albumHtml({ relatorio, mapa: mapaSvg(mapa, visitados), decadas, fotos, data });
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Álbum Meu Mundo Visitado', UTI: 'com.adobe.pdf' });
}
