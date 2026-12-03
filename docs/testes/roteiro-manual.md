# Roteiro de teste manual (aceitação)

Para conferir no celular (Expo Go ou APK) o que os testes automáticos não alcançam. Serve também de base para corrigir os trabalhos da turma: cada bloco corresponde a um nível do desafio.

**Como usar:** comece com o app limpo (desinstale e instale de novo, ou apague os dados). Marque ✅ ou ❌ e, se der ❌, anote o que apareceu.

Aparelho: __________ · Android ___ · Expo Go / APK · Data: ___/___/____ · Testador: __________

## Bronze – mapa e países
| # | Passo | Resultado esperado | ✅/❌ |
|---|---|---|---|
| B1 | Abrir o app | O mapa-múndi aparece em menos de 5 s, com "© OpenStreetMap" no canto | |
| B2 | Tocar no Brasil | O Brasil fica laranja e aparece "Brasil foi marcado como visitado." | |
| B3 | Tocar no Brasil de novo | Pergunta "Desmarcar país". Em "Não" nada muda, em "Sim, tirar" o Brasil volta à cor normal | |
| B4 | Marcar 3 países, fechar o app (tirar dos recentes) e abrir | Os 3 continuam laranja | |
| B5 | Aba Relatório | "Você conhece 3 dos 195 países do mundo (1,5%)" e as barras por continente | |
| B6 | Acentos no mapa | Nomes como "São Tomé" e "Côte d'Ivoire" aparecem sem caracteres estranhos | |

## Prata – cidades e estatísticas
| # | Passo | Resultado esperado | ✅/❌ |
|---|---|---|---|
| P1 | Lugares → Cidade → "Araras" → Buscar | Lista de resultados em até 3 s | |
| P2 | "É esta, adicionar" | Mensagem de confirmação, e o Brasil é marcado sozinho | |
| P3 | Voltar ao Mapa | Marcador da cidade no lugar certo | |
| P4 | Modo avião + buscar | Mensagem "Verifique a internet", sem travar | |
| P5 | Relatório | Território e população aparecem em números legíveis ("milhões de pessoas") | |

## Ouro – estados e CSV
| # | Passo | Resultado esperado | ✅/❌ |
|---|---|---|---|
| O1 | Mapa → Estados → tocar em SP | SP fica laranja, e o aviso confirma | |
| O2 | Estado com cidade marcada | Já aparece laranja, sem tocar | |
| O3 | Viagens → Importar → `exemplo_viagens.csv` | Importa as viagens e avisa 2 erros, com o número da linha | |
| O4 | Exportar | Abre o compartilhar. O arquivo abre no Excel ou Planilhas com as colunas certas | |

## v2 – coleções
| # | Passo | Resultado esperado | ✅/❌ |
|---|---|---|---|
| C1 | Lugares → Maravilhas → Cristo Redentor → Já estive aqui | "1 de 7". Brasil marcado. Com internet, o Rio entra nas cidades | |
| C2 | UNESCO → procurar "Cairo" | Filtra a lista rapidamente, sem travar | |
| C3 | Mapa → Legenda | Cada coleção com sua cor e emoji. Desligar uma camada some com os marcadores dela | |
| C4 | Marcar um território (Groenlândia) | Aparece em "Territórios e regiões" e não muda o "de 195" | |

## v3 – lembranças e acessibilidade
| # | Passo | Resultado esperado | ✅/❌ |
|---|---|---|---|
| L1 | Viagens → Lembrança → escolher foto, frase e ano → Salvar | "Ver lembrança" aparece. A foto continua lá depois de reabrir o app | |
| L2 | Linha do tempo | As viagens aparecem ordenadas por ano | |
| L3 | A+ três vezes | Todas as telas aumentam a letra. No máximo, o A+ fica apagado | |
| L4 | Relatório → Ouvir | Lê em português, sem ler os emojis, e diz "por cento" | |
| L5 | TalkBack ligado | Os botões são anunciados pelo nome (ex.: "Aumentar as letras, botão") | |

## v4 – álbum e Minha casa
| # | Passo | Resultado esperado | ✅/❌ |
|---|---|---|---|
| A1 | Relatório → Escolher minha casa → uma cidade | "Trocar minha casa" e a viagem mais distante de casa | |
| A2 | Álbum em PDF → Criar | Abre o compartilhar com o PDF. O PDF tem mapa, números e as fotos (pequenas) | |
| A3 | Museus → "Ver os 100 museus" | A lista passa de 50 para 100 | |

## v5 – pontos turísticos, temas e APK
| # | Passo | Resultado esperado | ✅/❌ |
|---|---|---|---|
| T1 | Pontos turísticos → procurar "Japão" | Até 20 lugares do Japão | |
| T2 | Álbum → tema "Alto contraste" → Criar | O PDF sai em preto e branco, com letra maior | |
| T3 | Instalar o APK | Ícone do globo na tela inicial. O app abre sem o Expo Go e sem o computador | |
| T4 | Atualizar o APK por cima | Os dados marcados continuam | |
