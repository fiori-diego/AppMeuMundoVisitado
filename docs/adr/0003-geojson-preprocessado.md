# ADR 0003 – GeoJSON pré-processado por script e base de 195 países

**Versão:** Bronze · **Status:** aceita

## Contexto
O arquivo de países do Natural Earth tem vários MB, códigos ISO inválidos (`-99` para França e Noruega), territórios e nenhum campo de área. A pergunta "quanto do mundo conheço?" precisa de um denominador claro.

## Decisão
- Um script em `scripts/` baixa o Natural Earth 1:50m e gera dois arquivos: `src/data/mapa.json`, com as geometrias, e `src/data/paises.json`, com nome, ISO, continente, área e população.
- O script calcula a área geodésica pelos polígonos e corrige os códigos ISO usando `ISO_A3_EH` e `ADM0_A3`.
- A base oficial tem 195 países (`scripts/base195.json`): os 193 membros da ONU mais o Vaticano e a Palestina.
- Territórios, como a Groenlândia, podem ser marcados, mas ficam fora da porcentagem.

## Alternativas descartadas
- **Carregar o GeoJSON cru no app:** fica lento, com dados inconsistentes e cálculos repetidos a cada abertura.
- **Usar todos os ~240 polígonos como denominador:** o resultado ficaria diferente do que as pessoas esperam ("195 países").

## Consequências
- (+) O app só lê dados limpos. Rodar o script de novo reproduz tudo.
- (−) O relatório precisa separar a base dos territórios (`separarBase()`). Esse caso apareceu na v2: a pessoa marcou 41 e o relatório mostrou 39.
