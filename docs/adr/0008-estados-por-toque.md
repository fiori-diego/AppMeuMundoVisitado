# ADR 0008 – Estados brasileiros por toque (malha do IBGE)

**Versão:** Ouro · **Status:** aceita

## Contexto
O público é brasileiro e pediu para marcar estados, não só países.

## Decisão
- A malha de UFs do IBGE vira uma segunda camada do mesmo mapa Leaflet.
- O app troca de camada com `window.modo('pais' | 'uf')`, e o toque numa UF manda `{tipo: 'toqueUF'}`.
- Uma UF também conta como visitada quando há uma cidade marcada nela.

## Alternativas descartadas
- **Lista de checkboxes:** funciona, mas perde a graça de "pintar o mapa".
- **Um segundo componente de mapa:** duplicaria a WebView e a comunicação com a página.

## Consequências
- (+) Reaproveita toda a ponte página ↔ app do ADR 0002.
- (−) O mapa fica mais pesado no modo UF. Por isso a camada só é desenhada quando esse modo está ativo.
