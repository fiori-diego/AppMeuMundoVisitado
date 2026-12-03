# Testes do Meu Mundo Visitado

O projeto tem quatro tipos de teste. Cada um responde a uma pergunta diferente, e cada versão do app (Bronze → v5) tem testes nos quatro.

| Tipo | Pergunta que responde | Onde | Ferramenta | Roda em |
|---|---|---|---|---|
| **Unidade** | "A conta está certa?" | `src/__tests__/unidade/` | Jest | computador, segundos |
| **Dados** | "Os arquivos gerados pelos scripts continuam coerentes?" | `src/__tests__/dados/` | Jest | computador, segundos |
| **Componente** | "A tela reage certo ao toque?" | `src/__tests__/componentes/` | Jest + React Native Testing Library | computador, sem celular |
| **Ponta a ponta (E2E)** | "O app de verdade, no celular, faz o caminho todo?" | `.maestro/` | Maestro | celular ou emulador Android |
| **Manual** | "O que nenhum robô confere: toque no mapa, PDF, voz, instalação" | [roteiro-manual.md](roteiro-manual.md) | pessoa + Expo Go ou APK | celular |

A decisão está explicada no [ADR 0013](../adr/0013-estrategia-de-testes.md).

## Pirâmide

```
            ▲  poucos, lentos, mais realistas
   manual   │  roteiro-manual.md (1 por versão)
   E2E      │  .maestro/ (7 fluxos)
 componente │  3 arquivos, 9 testes
 dados      │  2 arquivos, ~30 testes (um bloco por coleção)
 unidade    │  5 arquivos, 50 testes
            ▼  muitos, rápidos, isolados
```

Quanto mais baixo na pirâmide, mais barato rodar. Por isso a maior parte das regras fica em funções puras ([ADR 0005](../adr/0005-funcoes-puras-testadas.md)) e é testada lá embaixo.

## Como rodar

```bash
npm test                    # tudo o que roda no computador (unidade + dados + componentes)
npm run test:unidade
npm run test:dados
npm run test:componentes
npx tsc --noEmit            # checagem de tipos (também é um "teste")
npm run test:e2e            # Maestro: precisa do APK instalado e de um celular/emulador ligado
```

### Preparar o Maestro (uma vez)
1. Instale o Java 17 ou mais novo e o [Maestro CLI](https://maestro.dev). No Windows, siga a instalação para Windows da documentação oficial.
2. Ligue um emulador Android ou conecte o celular por USB com a depuração USB ativada (`adb devices` deve listar o aparelho).
3. Instale o APK do perfil `preview` (veja o README principal). Os fluxos usam o `appId` `io.github.fioridiego.meumundovisitado`.
4. Rode um fluxo: `maestro test .maestro/01-bronze.yaml`. Para rodar só uma versão use as tags, por exemplo `maestro test --include-tags=v3 .maestro`.

> **Expo Go:** os fluxos foram escritos para o APK. Para usar com o Expo Go, troque o `appId` para `host.exp.exponent` e abra o projeto com `- openLink: exp://IP-DO-COMPUTADOR:8081` no lugar do `launchApp`. O `clearState` apagaria os dados do próprio Expo Go, então nesse caso apague os dados pelo app.

## O que cada versão testa

| Versão | Unidade / dados (Jest) | Componente (RNTL) | E2E (Maestro) | Manual |
|---|---|---|---|---|
| **Bronze** | `stats`: percentuais, continentes, `alternarVisitado`; `dados/paises`: 195 países, ISO únicos, mapa ↔ lista | `mapa.test.tsx`: página pronta → `pintar`; toque marca, salva e confirma antes de desmarcar; dados voltam ao reabrir | `01-bronze`: abas e relatório 0 de 195 | toque no país pinta de laranja |
| **Prata** | `stats`: área, população, haversine; `relatorio` | `buscaCidade.test.tsx`: campo vazio, busca simulada, sem internet | `02-prata`: busca "Araras", fecha e reabre | marcador da cidade no mapa |
| **Ouro** | `csv`: importar, erros por linha, exportar; `dados/paises`: 27 UFs | `mapa.test.tsx`: botão Estados → `window.modo('uf')`, toque em SP | `03-ouro`: modo estados, exportar CSV | importar o `exemplo_viagens.csv` |
| **v2** | `stats`: coleções, raio, berços, `separarBase`; `dados/colecoes`: contrato de cada JSON | — | `04-v2-colecoes`: Cristo Redentor → 1 de 7 | legenda e camadas do mapa |
| **v3** | `linhaDoTempo`, `paraFala` | `fonte.test.tsx`: A-/A+ salvos | `05-v3-lembrancas`: lembrança 1975, linha do tempo, A+ | foto na lembrança, ouvir relatório |
| **v4** | `album`: HTML, SVG, escape; `stats`: Minha casa, extremos; museus 50 + 50 | — | `06-v4-album-casa`: Minha casa, janela do álbum | gerar e compartilhar o PDF |
| **v5** | `album`: temas; `dados/colecoes`: 1 a 20 pontos por país | — | `07-v5-turismo-temas`: busca por país, tema Oceano | APK instalado com ícone |

## Técnicas usadas (para estudar)

- **Dublê de teste (mock):** em `mapa.test.tsx` a WebView vira um `<View>` falso. O teste *faz o papel da página* do Leaflet (`fireEvent(mapa, 'message', ...)`) e guarda o que o app injeta (`window.pintar`, `window.modo`). Assim a ponte do [ADR 0002](../adr/0002-mapa-leaflet-webview.md) é testada sem navegador.
- **Internet simulada:** em `buscaCidade.test.tsx` o módulo `nominatim` é trocado por `jest.fn()`. O teste fica rápido, roda offline e controla o caso "sem internet".
- **Armazenamento falso:** o AsyncStorage usa o mock oficial da biblioteca, o que permite conferir o que foi salvo e simular "abrir o app de novo".
- **Consultar como a pessoa usa:** os testes acham os elementos pelo texto ou pelo `accessibilityLabel` (`getByLabelText('Aumentar as letras')`). Se o teste encontra, o leitor de tela também encontra. Testar e acessibilidade andam juntos.
- **Fluxo E2E reaproveitável:** `.maestro/comum/` tem subfluxos (abrir limpo, marcar o Cristo) usados por vários testes com `runFlow`.
- **Testes de contrato de dados:** `describe.each` roda as mesmas verificações para cada coleção. Uma coleção nova já nasce testada.

## Limites conhecidos

- O toque *dentro* do mapa não entra no Maestro: a WebView desenha num canvas, sem elementos para achar, e tocar por coordenada quebra com outro tamanho de tela. Fica no Jest (ponte) e no roteiro manual (visual).
- Os fluxos `02` e `06` precisam de internet (Nominatim). Os outros passam offline.
- O compartilhar do Android (CSV, PDF) é do sistema, fora do app. O Maestro só confere que a janela abriu.
