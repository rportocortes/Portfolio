# Memória do projeto

A memória do projeto é o que a próxima sessão precisa saber para não recomeçar do zero. Guarde em `processo/memoria-do-projeto.md`. **Regra:** guarde o que não dá para descobrir lendo o código ou o histórico (decisões, preferências, pendências e aprendizados), e nunca dados sensíveis.

## O que guardar

| Tipo | Exemplos |
|---|---|
| **Quem é a pessoa e como trabalha** | Idioma das respostas, preferências de comunicação e como confirmar a interpretação do pedido |
| **Fluxo combinado** | Uma branch por mudança; enviar a branch antes de integrar; só a Lead integra; proteção da `main` ativa |
| **Decisões do projeto** | Público-alvo, estrutura aprovada, paleta, o que não pode mudar, o que ficou de fora e por quê |
| **Estado** | O que está integrado, o que está em andamento, o endereço do repositório, os comandos de teste |
| **Pendências** | Lista curta e viva, com a decisão que cada uma espera |
| **Aprendizados** | O que mudou no aceite ou na verificação do projeto após uma regressão |
| **Tarefas e retrabalho** | Por tarefa: a issue, a sessão (Builder #N, Designer), as passagens por cota, se houve retrabalho e por quê, e o consumo. É a medida do trabalho na Fase 9 |
| **Referências** | Onde estão a spec, o plano, o painel de tarefas e a referência estudada |

## O que NÃO guardar

- E-mail, telefone, tokens, chaves e senhas.
- O que já está no código ou no histórico do Git (estrutura de arquivos, quem mudou o quê).
- Detalhes que só valem para a conversa de hoje.

## Gabarito

```markdown
---
name: nome-curto-do-projeto
description: uma linha que diga para que serve esta memória
type: project
---

Estado (AAAA-MM-DD): o que está integrado e onde (repositório, branch principal, comandos de teste).

Decisões da pessoa: ...

Pendências (em aberto):
- ...

Tarefas (issue · trilha · sessão · passagens · retrabalho · consumo):
- #N · Padrão · Builder (API e dados) · nenhuma · sem retrabalho · consumo da sessão

**Why:** por que esta memória existe.
**How to apply:** como usar nas próximas sessões.
```

Mantenha **uma linha por memória** no índice (`MEMORY.md`), com um gancho que diga quando ela é relevante, e atualize ou apague memórias que ficaram erradas.

## Estado

2026-12-23: a pessoa decidiu recomeçar o portfolio do zero. A base está em `feat/portfolio-zero`, só com a estrutura de engenharia e uma página mínima. Não integre na `main` antes de o site novo existir: o merge publica.

2026-12-27: o redesenho completo (commit 7a85cf7) foi recusado em parte. A pessoa quer evoluir a versão anterior, e não trocar por outra. Ficou decidido:
- A abertura original (nome aceso pela luz e chuva de pixels, que a pessoa chama de "fogo pixelado") é o principal diferencial. Não simplificar nem trocar por outro conceito.
- A seção Projetos está aprovada como está. Não redesenhar.
- Tecnologias em linhas com pequenos retângulos, e nunca com nomes gigantes. Experiência e Formação são seções separadas. "Como posso ajudar" não volta.
- As animações em pixels fazem parte da identidade: não remover para simplificar.

A combinação está em `docs/design-system/04-combinacao.md`. Em 27/12 a versão atual entrou no Figma (arquivo "Trabalhos", página "Portfolio", à direita de tudo), com os quadros "Sobre mim: sua ideia" (computador e celular).

O redesenho do commit 7a85cf7 também está lá, a pedido da pessoa, nos quadros "Redesenho 27/12" e "Redesenho, Sobre mim: sua ideia". Ela pediu essa versão no Figma, e não a troca no site.

Sobre mim: a pessoa viu os quadros e escolheu o desenho da abertura do redesenho, com "Sobre mim" gigante no lugar do nome, logo depois da chuva. Já está no site.

2026-12-28: a pessoa pediu o título de Sobre mim do tamanho e na posição do nome no redesenho, também em janelas largas e baixas (#39). Título, cargo, texto e botões ficam sempre na mesma tela: em janela baixa, o texto vai para o lado de "mim", dentro do azul. No Figma, os quadros da página "Portfolio" ficam em seções: "1. Site atual", "2. Abertura e chuva", "3. Cores e tipografia" e "4. Referências". Quadro novo entra em uma delas.

2026-12-28: a pessoa escolheu para Sobre mim o texto "Minha história": produção e logística, faculdade, trabalho com software e o Startup Weekend (#42). O currículo em inglês nasce de `docs/curriculo/resume-en.html`; mudou o português, muda ele também.

2026-12-28, mais tarde: a pessoa trocou o texto de Sobre mim por um mais direto, que ela mesma escreveu, tirou a Distral da Experiência, pediu a aba com "Software Engineer" e o texto dos projetos antes do painel no celular (#47).

Pendências:
- Captura ou vídeo do MVP do AutoCare, e as tecnologias usadas nele: o painel mostra só o caminho da equipe.
- Requisitos, referências visuais e telas do portfolio novo.
- As pendências do site estão nas issues abertas do repositório (#22 a #32). Cada tarefa nova começa por uma issue.

2026-12-27: a pessoa confirmou o cargo do site (Assistente de Desenvolvimento de Software, desde março de 2026) e aprovou o currículo novo. O PDF exportado pelo Figma sai com o texto interno fora de ordem; o do site foi ajustado para programas de seleção lerem certo. O README fica vazio a pedido dela.
