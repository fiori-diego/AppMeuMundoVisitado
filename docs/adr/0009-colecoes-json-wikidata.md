# ADR 0009 – Coleções em JSON estático geradas do Wikidata

**Versões:** v2, v3 e v5 · **Status:** aceita

## Contexto
O app ganhou listas para "colecionar": patrimônios da UNESCO, maravilhas, cumes, cordilheiras, desertos, museus (top 50 e top 100) e pontos turísticos.

## Decisão
- Cada coleção é um JSON em `src/data/colecoes/`, gerado por um script em `scripts/`. Todas seguem o mesmo formato: `id`, `titulo`, `icone`, `cor`, `raioKm` e `itens`.
- Os dados vêm do Wikidata (licença CC0). A consulta usa o QLever, porque o `query.wikidata.org` estourava o tempo.
- "Mais importante" é medido pelo número de Wikipédias com artigo sobre o lugar.
- Um item conta como visitado quando a pessoa o marca ou tem uma cidade a até `raioKm` dele.

## Alternativas descartadas
- **TripAdvisor ou o site da UNESCO:** os termos de uso proíbem a extração dos dados.
- **API em tempo real:** exige internet e é lenta. As listas mudam pouco.

## Consequências
- (+) Uma coleção nova é só um JSON: a tela, a legenda e o relatório são genéricos.
- (−) Os dados envelhecem. Para atualizar, roda o script de novo.
- Armadilhas registradas: a Holanda não tem ISO no Wikidata (mapeada à mão), e um lugar na fronteira entra nos dois países (id `qid-iso3`).
