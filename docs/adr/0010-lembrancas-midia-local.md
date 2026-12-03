# ADR 0010 – Lembranças, acessibilidade e mídia no aparelho

**Versões:** v3 e v4 · **Status:** aceita

## Contexto
O público inclui pessoas idosas: elas querem guardar fotos e datas das viagens, ler com letra grande e ouvir o relatório.

## Decisão
- As fotos são escolhidas com `expo-image-picker` e reduzidas com `expo-image-manipulator` e copiadas para `Paths.document/lembrancas`. O AsyncStorage guarda só o caminho do arquivo.
- Uma lembrança tem data, texto e foto. A linha do tempo é montada por uma função pura (`linhaDoTempo.ts`).
- O tamanho da letra (A+ e A-) é aplicado em todas as telas pelo hook `useEstilo()`.
- O relatório pode ser lido em voz alta com `expo-speech`. O `paraFala()` tira os emojis e lê "por cento".

## Alternativas descartadas
- **Guardar só o link da galeria:** a foto some se a pessoa apagá-la da galeria.
- **Foto em tamanho original no PDF:** poucas fotos em base64 já fazem o PDF falhar. Por isso o `fotoParaAlbum` reduz as fotos.
- **Usar só a configuração de fonte do sistema:** nem todo componente respeita essa configuração.

## Consequências
- (+) Tudo funciona offline e sem conta.
- (−) Trocar de celular exige o CSV e o álbum. As fotos não vão no CSV.
