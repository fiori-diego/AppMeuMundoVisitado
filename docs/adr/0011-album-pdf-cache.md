# ADR 0011 – Álbum em PDF salvo em base64 no cache

**Versões:** v4 e v5 · **Status:** aceita

## Contexto
O álbum (mapa, números e lembranças) virou um PDF para imprimir ou mandar pelo WhatsApp. No Expo Go, o compartilhamento falhava com "Not allowed to read file under given URL".

## Decisão
- O HTML do álbum é gerado por funções puras (`album.ts`: `albumHtml`, `mapaSvg`, `escaparHtml`). O mapa vai em SVG porque não precisa de rede.
- O `expo-print` gera o PDF com `base64: true`. O app grava esse conteúdo em `Paths.cache` e compartilha esse arquivo.
- Na v5 a pessoa escolhe o tema antes de gerar (`TEMAS_ALBUM`), sem mudar a estrutura do HTML.

## Alternativas descartadas
- **Compartilhar o URI devolvido pelo `expo-print`:** é o arquivo que o Expo Go não deixa ler.
- **Reduzir as fotos:** foi a primeira tentativa de correção e não era a causa. Só a mensagem de erro real mostrou o problema.

## Consequências
- (+) Funciona igual no Expo Go e no APK.
- Lição para a turma: diagnostique pela mensagem de erro, não pelo palpite.
