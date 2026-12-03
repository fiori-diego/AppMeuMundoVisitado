# ADR 0013 – Estratégia de testes em camadas

**Versões:** todas (organizada depois da v5) · **Status:** aceita

## Contexto
Até a v5 havia só testes unitários num único arquivo por módulo. Parte do app só podia ser conferida no Expo Go: o toque no mapa, o PDF, a voz. A disciplina precisa mostrar que testar não se resume a "teste unitário".

## Decisão
Os testes ficam em cinco camadas, separadas por pasta ([docs/testes](../testes/README.md)):
1. **Unidade** (`src/__tests__/unidade`): funções puras ([ADR 0005](0005-funcoes-puras-testadas.md)).
2. **Dados** (`src/__tests__/dados`): o contrato dos JSON gerados por script ([ADR 0003](0003-geojson-preprocessado.md) e [ADR 0009](0009-colecoes-json-wikidata.md)).
3. **Componente** (`src/__tests__/componentes`): React Native Testing Library 14, com a WebView, o Nominatim e o AsyncStorage substituídos por dublês.
4. **E2E** (`.maestro/`): Maestro, fluxos em YAML, um por versão, rodando no APK.
5. **Manual** (`docs/testes/roteiro-manual.md`): o que depende de olho humano ou do sistema operacional.

## Alternativas descartadas
- **Detox para o E2E:** exige build de desenvolvimento e configuração nativa, e os testes são em JS mais verboso. O YAML do Maestro é legível para quem está começando e roda no APK pronto.
- **Testes de snapshot:** quebram a cada ajuste visual e não dizem *o que* está errado.
- **Testar o mapa por coordenadas no Maestro:** é frágil, porque depende do tamanho da tela e do zoom.

## Consequências
- (+) `npm test` roda tudo que não precisa de celular, em segundos.
- (+) Os testes procuram os elementos pelo `accessibilityLabel`, o que mantém a acessibilidade honesta.
- (−) Para o Maestro é preciso Java, o Maestro CLI, um aparelho com `adb` e o APK.
- (−) Os fluxos 02 e 06 dependem do Nominatim (internet).
