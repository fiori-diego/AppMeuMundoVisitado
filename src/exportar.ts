import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import { albumHtml, mapaSvg, TemaAlbum, TEMAS_ALBUM } from './album';
import mapa from './data/mapa.json';
import { Relatorio } from './relatorio';
import { fotoParaAlbum } from './fotos';
import { Decada } from './types';

const MAX_FOTOS = 20; // limita o tamanho do PDF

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
 * Álbum em PDF: monta o HTML (mapa em SVG, números e linha do tempo com fotos reduzidas),
 * gera o PDF com expo-print e abre o compartilhar (imprimir, WhatsApp, e-mail...).
 * Se o PDF falhar com as fotos, tenta de novo sem elas. Devolve se as fotos ficaram de fora.
 */
export async function exportarAlbum(
  relatorio: Relatorio,
  visitados: string[],
  decadas: Decada[],
  tema: TemaAlbum = TEMAS_ALBUM[0],
): Promise<{ semFotos: boolean }> {
  const fotos: Record<string, string> = {};
  const comFoto = decadas.flatMap((d) => d.itens).filter((i) => i.foto).slice(0, MAX_FOTOS);
  for (const i of comFoto) {
    try {
      fotos[i.alvo] = await fotoParaAlbum(i.foto!);
    } catch {
      // foto apagada ou ilegível: o álbum sai sem ela
    }
  }
  const data = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const svg = mapaSvg(mapa, visitados, 1000, tema);
  // base64: true devolve o conteúdo do PDF; assim gravamos uma cópia na pasta do app (ver abaixo).
  const gerar = (f: Record<string, string>) =>
    Print.printToFileAsync({ html: albumHtml({ relatorio, mapa: svg, decadas, fotos: f, data, tema }), base64: true });

  let semFotos = false;
  let pdf;
  try {
    pdf = await gerar(fotos);
  } catch (erro) {
    if (!Object.keys(fotos).length) throw erro;
    pdf = await gerar({}); // segunda tentativa, sem fotos
    semFotos = true;
  }
  // No Expo Go, o expo-sharing não pode ler a pasta onde o expo-print salva o PDF
  // ("Not allowed to read file under given URL"). Gravamos o PDF no cache do app, como o CSV.
  const arquivo = new File(Paths.cache, 'album_meu_mundo_visitado.pdf');
  arquivo.create({ overwrite: true });
  await arquivo.write(pdf.base64 ?? '', { encoding: 'base64' });
  await Sharing.shareAsync(arquivo.uri, { mimeType: 'application/pdf', dialogTitle: 'Álbum Meu Mundo Visitado', UTI: 'com.adobe.pdf' });
  return { semFotos };
}
