# Requisitos

Proposta escrita a partir do que já foi decidido em `memoria-do-projeto.md` e do que o site faz hoje. **A lista, os pesos e a ordem esperam a aprovação do Rafael.**

| ID | Requisito | Valor | Esforço | Risco | Prioridade proposta |
|---|---|---|---|---|---|
| R-01 | Entender quem é o Rafael na primeira passada | alto | M | baixo | 1 |
| R-02 | Ver projetos com problema e contribuição | alto | M | médio | 2 |
| R-03 | Entrar em contato | alto | P | baixo | 3 |
| R-04 | Baixar o currículo no idioma da página | alto | P | baixo | 4 |
| R-05 | Ler em português ou inglês | médio | M | baixo | 5 |
| R-06 | Usar no celular, no teclado e com menos movimento | alto | M | médio | 6 |
| R-07 | Carregar rápido e com segurança | médio | P | médio | 7 |

## R-01 · Entender quem é o Rafael na primeira passada

- **Necessidade:** quem recruta ou contrata precisa saber em segundos quem é a pessoa, o que faz e o que já fez. Hipótese: confirmar perguntando a quem recebeu o link.
- **História:** como recrutador ou cliente, quero entender quem é o Rafael logo no começo, para decidir se continuo lendo.
- **Regras de negócio:**
  - Só fatos confirmados pelo dono do site.
  - Sem foto do rosto, endereço ou CEP.
- **Casos de erro:**
  - Fonte não carrega: o texto aparece com a fonte do sistema.
- **Critérios de sucesso:**
  - [ ] O nome fica sozinho na primeira tela, com a dica de rolagem
  - [ ] Título, cargo, texto e botões de Sobre mim cabem na mesma tela, de 320x568 a 1920x1080, em português e inglês
- **Dependências:** nenhuma.
- **Telas:** Abertura, Sobre mim.
- **Peso:** valor alto, esforço M, risco baixo.

## R-02 · Ver projetos com problema e contribuição

- **Necessidade:** quem avalia precisa separar o que o Rafael fez do que a equipe fez.
- **História:** como recrutador técnico, quero ver o problema, a parte dele e o link de cada projeto, para avaliar a experiência real.
- **Regras de negócio:**
  - Tecnologia ou resultado só entra se for confirmado.
  - Trabalho de outras pessoas leva o nome delas.
- **Casos de erro:**
  - Projeto sem imagem autorizada: mostra o diagrama, sem captura inventada.
- **Critérios de sucesso:**
  - [ ] Cada projeto mostra problema, contribuição e um link que abre
  - [ ] Os diagramas funcionam por toque, mouse e teclado
- **Dependências:** nenhuma.
- **Telas:** Projetos.
- **Peso:** valor alto, esforço M, risco médio.

## R-03 · Entrar em contato

- **Necessidade:** quem se interessou precisa falar com o Rafael sem procurar.
- **História:** como recrutador ou cliente, quero chamar pelo canal que prefiro, para combinar uma conversa.
- **Regras de negócio:**
  - Canais: WhatsApp, e-mail, LinkedIn e GitHub. Sem formulário, então o site não guarda dados.
- **Casos de erro:**
  - Aparelho sem aplicativo de e-mail: os outros canais continuam disponíveis na mesma tela.
- **Critérios de sucesso:**
  - [ ] O menu leva ao contato em um toque
  - [ ] Todos os canais aparecem sem rolar mais, no celular e no computador
- **Dependências:** nenhuma.
- **Telas:** Contato.
- **Peso:** valor alto, esforço P, risco baixo.

## R-04 · Baixar o currículo no idioma da página

- **Necessidade:** processos seletivos pedem o currículo em PDF.
- **História:** como recrutador, quero baixar o currículo no idioma em que estou lendo, para encaminhar para a vaga.
- **Regras de negócio:**
  - Os dois PDFs têm o mesmo conteúdo.
  - O texto do PDF pode ser lido por sistemas de triagem.
- **Casos de erro:**
  - Arquivo ausente: o teste falha antes de publicar.
- **Critérios de sucesso:**
  - [ ] Em português baixa o PDF em português; em inglês, o PDF em inglês
- **Dependências:** R-05.
- **Telas:** Sobre mim.
- **Peso:** valor alto, esforço P, risco baixo.

## R-05 · Ler em português ou inglês

- **Necessidade:** vagas de fora do Brasil precisam do site em inglês. Hipótese: confirmar se chegam contatos em inglês.
- **História:** como visitante, quero trocar o idioma da página, para ler no idioma que entendo.
- **Regras de negócio:**
  - Abre em português. O botão mostra o idioma atual.
- **Casos de erro:**
  - Armazenamento bloqueado: a troca funciona, só não é lembrada na próxima visita.
- **Critérios de sucesso:**
  - [ ] Todo o texto muda, inclusive o título da aba
  - [ ] A escolha é lembrada ao recarregar
- **Dependências:** nenhuma.
- **Telas:** Cabeçalho.
- **Peso:** valor médio, esforço M, risco baixo.

## R-06 · Usar no celular, no teclado e com menos movimento

- **Necessidade:** boa parte das pessoas abre o link no celular, e o efeito visual não pode impedir ninguém.
- **História:** como visitante, quero navegar com o aparelho e as preferências que tenho, para ver o conteúdo inteiro.
- **Regras de negócio:**
  - WCAG 2.2 AA.
  - Com movimento reduzido, nada se move e nada some.
- **Casos de erro:**
  - Sem WebGL ou em máquina lenta: o nome fica aceso e parado.
  - Celular girado: a pessoa continua na mesma seção.
- **Critérios de sucesso:**
  - [ ] Sem rolagem lateral a partir de 320 px
  - [ ] Alvos de toque com 44 px ou mais
  - [ ] Nenhuma violação WCAG AA nos testes automáticos
- **Dependências:** nenhuma.
- **Telas:** todas.
- **Peso:** valor alto, esforço M, risco médio.

## R-07 · Carregar rápido e com segurança

- **Necessidade:** quem abre o link não espera, e a página não pode carregar código de fora.
- **História:** como visitante, quero que a página abra rápido, para não desistir antes de ver.
- **Regras de negócio:**
  - Só recursos do próprio site (CSP).
  - Lighthouse: desempenho, boas práticas e SEO com 90 ou mais; acessibilidade com 95 ou mais.
- **Casos de erro:**
  - Recurso de fora: é barrado, e o teste da CSP falha.
- **Critérios de sucesso:**
  - [ ] As notas mínimas passam no CI
  - [ ] Nenhuma violação da CSP ao percorrer a página
- **Dependências:** nenhuma.
- **Telas:** todas.
- **Peso:** valor médio, esforço P, risco médio.

## Fora do escopo

- Formulário de contato, área com login, blog e painel de edição.
- Lista de serviços: ainda não há serviços definidos.
- Imagem do MVP do AutoCare, até a equipe autorizar (issue 26).

Cada issue cita os requisitos que atende; cada PR diz quais atendeu. Requisito novo ou mudado passa pelo Rafael.
