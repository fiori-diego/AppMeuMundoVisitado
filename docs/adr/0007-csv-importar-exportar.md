# ADR 0007 – CSV para importar e exportar

**Versão:** Ouro · **Status:** aceita

## Contexto
Quem já tem uma lista numa planilha quer trazê-la para o app. E, sem servidor, o CSV é a forma de fazer backup.

## Decisão
- A leitura usa o papaparse, e a validação fica em funções puras (`interpretarCsv`, `descreverErros`).
- A exportação gera o arquivo com `gerarCsv`, grava com a API `File`/`Paths` do `expo-file-system` e compartilha com o `expo-sharing`.
- O arquivo é gravado em `Paths.cache`, porque é de lá que o Expo Go consegue compartilhar.

## Alternativas descartadas
- **JSON:** pessoas idosas e professores abrem CSV no Excel, mas não abrem JSON.
- **Sincronizar com a nuvem:** exige login (fica para o futuro).

## Consequências
- (+) Os erros vêm em português e com o número da linha.
- (−) O formato do CSV vira um contrato: mudar colunas exige compatibilidade com arquivos antigos.
