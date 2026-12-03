# ADR 0012 – Instalação por APK (EAS Build) e ícone gerado por script

**Versão:** v5 · **Status:** aceita

## Contexto
O app deve abrir sozinho, com ícone próprio, sem depender do Expo Go nem do computador ligado.

## Decisão
- O perfil `preview` do `eas.json` gera um APK pelo EAS Build (na nuvem da Expo). O APK é instalado direto no Android, liberando "instalar apps desconhecidos".
- O ícone e a splash são gerados por `scripts/gerar-icone.py` (Pillow) a partir do próprio `mapa.json`: um globo com países em laranja.

## Alternativas descartadas
- **Publicar na Play Store:** exige conta paga, revisão e política de privacidade. É exagero para a disciplina.
- **Build local:** exige o SDK do Android, que o Expo evita (ADR 0001).
- **Ícone desenhado à mão:** o script garante as cores do app e todos os tamanhos (adaptativo, monocromático, favicon).

## Consequências
- (+) Um link de download serve para a turma inteira.
- (−) Exige conta Expo, e o `app.json` passa a ter o `projectId` do EAS.
