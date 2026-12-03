# ADR 0006 – Cidades pela API do Nominatim (OpenStreetMap)

**Versão:** Prata · **Status:** aceita

## Contexto
Não dá para embarcar no app todas as cidades do mundo. A pessoa digita o nome da cidade ou toca no mapa.

## Decisão
- A busca por nome e a busca reversa (de coordenada para cidade) usam o Nominatim (`src/nominatim.ts`).
- O app envia um `User-Agent` próprio e respeita a regra de no máximo 1 pedido por segundo (`esperarVez`).
- A cidade é salva com o país e as coordenadas, e não depende mais da API depois disso.

## Alternativas descartadas
- **Google Places:** exige chave e cobrança.
- **Lista local de cidades:** dezenas de MB, ou incompleta.

## Consequências
- (+) Gratuito, mundial e com dados abertos.
- (−) Precisa de internet para adicionar cidades e está sujeito à política de uso do serviço.
- (+) As coordenadas salvas permitem cálculos offline depois, como a distância (haversine) e o raio das coleções.
