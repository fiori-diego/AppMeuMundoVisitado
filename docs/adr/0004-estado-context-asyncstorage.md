# ADR 0004 – Estado global com Context + AsyncStorage

**Versão:** Bronze (ampliada até a v5) · **Status:** aceita

## Contexto
O mapa, a lista e o relatório mostram os mesmos dados, e tudo precisa sobreviver ao fechamento do app. Não há servidor.

## Decisão
- Um único `VisitadosContext` guarda países, cidades, UFs, lugares, lembranças e preferências.
- Cada fatia é salva no AsyncStorage numa chave própria (`@meumundo/visitados`, `@meumundo/cidades` etc.).
- Uma flag `carregado` impede que o estado vazio do primeiro render apague o que estava salvo.

## Alternativas descartadas
- **Redux ou Zustand:** biblioteca a mais para um estado pequeno, e mais um conceito para a turma.
- **SQLite:** os dados são listas pequenas, sem consultas relacionais.
- **Backend com login:** fica para uma versão futura (Supabase), porque exige conta e servidor.

## Consequências
- (+) Simples de explicar: "o Context é a memória, o AsyncStorage é o caderno".
- (+) Uma chave por fatia permite adicionar recursos sem migrar os dados antigos.
- (−) Os dados ficam só no aparelho. O backup é feito pelo CSV (ADR 0007).
