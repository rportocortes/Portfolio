# Como contribuir

O fluxo e as regras estão em [AGENTS.md](AGENTS.md) e valem para pessoas e agentes.

## Preparar

```bash
npm ci
npm run dev
```

## Verificações

| Comando              | O que confere                                      | Onde roda                                         |
| -------------------- | -------------------------------------------------- | ------------------------------------------------- |
| `npm run check`      | TypeScript, ESLint e Prettier                      | local e CI                                        |
| `npm test`           | Unidade e integração, com Vitest                   | local e CI                                        |
| `npm run test:build` | Build de produção                                  | local e CI                                        |
| `npm run test:e2e`   | Página real e acessibilidade, com Playwright e axe | Chrome no local; Chromium, Firefox e WebKit no CI |
| `npm run lighthouse` | Desempenho, acessibilidade e SEO, depois do build  | local e CI                                        |
| CodeQL e `npm audit` | Vulnerabilidades no código e nas dependências      | CI                                                |

`npm run format` corrige a formatação.

## Etiquetas

| Etiqueta         | Uso                                          |
| ---------------- | -------------------------------------------- |
| `bug`            | Problema de funcionamento                    |
| `enhancement`    | Melhoria ou funcionalidade                   |
| `security`       | Reforço de segurança que não expõe uma falha |
| `performance`    | Desempenho                                   |
| `technical-debt` | Dívida técnica                               |
| `testing`        | Testes automatizados                         |
| `ux-ui`          | Interface e usabilidade                      |
| `documentation`  | Documentação                                 |
| `tarefa`         | Tarefa pronta para uma sessão construir      |

## Auditorias

| Área                                         | Como                                    | Quando                     |
| -------------------------------------------- | --------------------------------------- | -------------------------- |
| Segurança e dependências                     | `security.yml` e Dependabot             | toda segunda e a cada PR   |
| Navegadores, acessibilidade e desempenho     | `ci.yml`                                | toda segunda e a cada push |
| Arquitetura, cobertura de testes e interface | revisão com as personas do Agent Skills | ao fechar um marco         |

Problema confirmado vira issue. Vulnerabilidade segue o [SECURITY.md](SECURITY.md).
