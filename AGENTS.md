# Regras para agentes de IA

Valem para qualquer agente neste repositório. O `CLAUDE.md` importa este arquivo e acrescenta o que é do Claude Code.

## Fluxo

1. **Issue:** problema, prioridade e critérios de aceite.
2. **Branch em worktree própria**, a partir da `main` atualizada. Nunca commit direto na `main`.
3. **Implementação**, com teste antes do código quando muda comportamento.
4. **Verificação local:** `npm run check`, `npm test`, `npm run test:build` e, se muda a página, `npm run test:e2e`.
5. **Pull Request** com `Closes #N`, revisão e CI verde.
6. **Merge**, que encerra a issue. O merge na `main` publica o site e espera a aprovação da pessoa.

## Issues

- Antes de começar, consulte as issues abertas e veja se já existe uma relacionada.
- Registre como issue o bug, a regressão ou a dívida técnica que achar fora do escopo, sem duplicar. Não aumente a tarefa atual para corrigir.
- Cada issue traz contexto, evidência, comportamento atual, comportamento esperado e critérios de aceite.
- Só abra issue com evidência concreta, nunca por suposição.
- **Vulnerabilidade não vira issue pública.** O repositório é aberto: siga o `SECURITY.md`. A etiqueta `security` é para reforço que não expõe uma falha explorável.
- Nenhum dado pessoal, senha ou token em issue, PR, commit ou captura.

## Qualidade

- Correção de bug traz teste de regressão sempre que for aplicável.
- Nunca pule teste, baixe meta ou suprima regra só para o CI passar.
- A tarefa só termina com os critérios de aceite e as verificações obrigatórias cumpridos.
- Decisão técnica difícil de desfazer vira um ADR em `docs/adr/`.
