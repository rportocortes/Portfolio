# 0001: Recomeçar o portfolio com a estrutura de engenharia pronta

- **Status:** aceita
- **Data:** 2026-12-23

## Contexto

O portfolio teve várias versões em pastas e branches diferentes, sem testes, sem CI e sem lista de tarefas. Ficou difícil saber qual valia.

## Decisão

Recomeçar o site do zero em React, TypeScript e Vite. Issues, testes, CI, análise de segurança e regras para agentes entram antes da primeira tela. As tarefas ficam nas GitHub Issues, e cada uma ganha branch e worktree próprias.

## Alternativas consideradas

- **Continuar do redesign anterior:** já tinha testes e componentes separados, mas a pessoa preferiu um site novo.
- **Next.js:** o site é uma página estática, sem servidor. O Vite atende com menos peças.

## Consequências

- O site no ar continua o antigo até o novo ficar pronto.
- Toda mudança passa por issue, PR e CI, o que custa mais em ajustes pequenos.
