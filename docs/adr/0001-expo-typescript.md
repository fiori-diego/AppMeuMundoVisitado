# ADR 0001 – Expo (managed) + TypeScript estrito

**Versão:** Bronze · **Status:** aceita

## Contexto
A turma precisa rodar o app no próprio celular sem instalar Android Studio nem Xcode, e o código vai ser lido por quem está aprendendo React Native.

## Decisão
Usar Expo (SDK 58) no fluxo *managed*, testando pelo Expo Go, com TypeScript em modo `strict` e testes com Jest (`jest-expo`).

## Alternativas descartadas
- **React Native CLI puro:** exige o SDK do Android ou o Xcode e uma compilação nativa a cada mudança.
- **JavaScript sem tipos:** erros como `paisIso` escrito errado só apareceriam no celular.

## Consequências
- (+) Basta ler o QR code. Recarga rápida. As bibliotecas `expo-*` já vêm compatíveis entre si.
- (−) Só entram bibliotecas nativas que existem no Expo Go. Isso pesou no ADR 0002 (mapa) e no ADR 0011 (PDF).
- (−) Para instalar sem o Expo Go é preciso o EAS Build (ADR 0012).
