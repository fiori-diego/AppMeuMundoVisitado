# Decisões de arquitetura (ADRs)

Cada arquivo registra uma decisão: o contexto, o que foi decidido, as alternativas descartadas e as consequências. O formato é o de Michael Nygard, resumido.

| ADR | Decisão | Versão |
|---|---|---|
| [0001](0001-expo-typescript.md) | Expo managed + TypeScript estrito | Bronze |
| [0002](0002-mapa-leaflet-webview.md) | Mapa com Leaflet dentro de WebView | Bronze |
| [0003](0003-geojson-preprocessado.md) | GeoJSON pré-processado e base de 195 países | Bronze |
| [0004](0004-estado-context-asyncstorage.md) | Estado com Context + AsyncStorage | Bronze |
| [0005](0005-funcoes-puras-testadas.md) | Regras em funções puras testadas | Prata |
| [0006](0006-cidades-nominatim.md) | Cidades pelo Nominatim | Prata |
| [0007](0007-csv-importar-exportar.md) | CSV para importar e exportar | Ouro |
| [0008](0008-estados-por-toque.md) | Estados brasileiros por toque | Ouro |
| [0009](0009-colecoes-json-wikidata.md) | Coleções em JSON gerado do Wikidata | v2, v3, v5 |
| [0010](0010-lembrancas-midia-local.md) | Lembranças, acessibilidade e mídia local | v3, v4 |
| [0011](0011-album-pdf-cache.md) | Álbum em PDF em base64 no cache | v4, v5 |
| [0012](0012-apk-eas-icone.md) | APK pelo EAS e ícone gerado por script | v5 |
| [0013](0013-estrategia-de-testes.md) | Estratégia de testes em camadas | todas |

Para uma nova decisão, copie um ADR, use o próximo número e, se ela substituir outra, marque a antiga como "substituída por ADR 00XX".
