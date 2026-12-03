# ADR 0005 – Regras de negócio em funções puras e testadas

**Versão:** Prata (ampliada até a v5) · **Status:** aceita

## Contexto
Porcentagens por continente, área, população, distância e coleções são fáceis de errar e difíceis de conferir tocando na tela.

## Decisão
- Todo cálculo fica em módulos sem React nem I/O: `stats.ts`, `csv.ts`, `relatorio.ts`, `linhaDoTempo.ts` e `album.ts`.
- Esses módulos têm testes Jest em `src/__tests__`. As telas só chamam as funções e mostram o resultado.

## Alternativas descartadas
- **Calcular dentro dos componentes:** o cálculo fica misturado com a renderização, sem teste e duplicado entre as telas.

## Consequências
- (+) Os testes do relatório pegaram erros reais antes do Expo Go, como o caso dos 41 contra 39 países.
- (+) As mesmas funções geram o texto, a fala (`paraFala`) e o PDF.
- (−) É preciso disciplina para não pôr lógica nas telas.
