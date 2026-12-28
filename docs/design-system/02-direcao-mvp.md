# Direção do MVP da landing page

Estado em 2026-12-23: proposta montada no Figma (arquivo "Trabalhos", página "Portfolio"), aguardando validação.

## Pedido

- Tipografia do Dennis Snellenberg, fundo branco, azul e pixels do agentes.chat, combinando com o README do perfil.
- Do Stas Bondar, só o início em que o nome aparece onde o mouse passa, sem a demora da abertura.

## Decisões

| Tema           | Escolha                         | Motivo                                                                                                                                              |
| -------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Azul           | `#1F5FC8`                       | Medido no agentes.chat. Texto branco sobre ele tem contraste de 5,95:1                                                                              |
| Azuis de apoio | `#3B80E8` e `#8FBDFB`           | Luz, "Scroll Down", foco, botão com o mouse e pixels. Sem texto branco sobre eles: não passa em 4,5:1                                               |
| Neutros        | `#FFFFFF`, `#0A0A0C`, `#5B6478` | Fundo, títulos e texto de apoio                                                                                                                     |
| Fonte          | Geist                           | Escolhida em 26/12/2026 no lugar da Inter Tight, depois de comparar sete fontes no próprio site. Gratuita (OFL). A Dennis Sans é exclusiva do autor |
| Pixel          | Dithering Bayer 4x4             | Nas passagens de cor, no retrato, nas artes e no efeito do nome                                                                                     |

## Efeito do nome

- Em repouso, o nome fica visível em branco a 30%: não depende do mouse para ser lido.
- O mouse acende um pincel de 160 px, que se desfaz em pixels em cerca de 1,3 s.
- A abertura começa acesa e se apaga sozinha. O conteúdo já está na tela desde o início.
- No site: em toque, só a abertura; com `prefers-reduced-motion`, nome aceso e parado.

## Falta confirmar

- Fonte e textos, os serviços oferecidos (rascunho) e o cargo e a data na Engrenagem Digital (fora do texto por enquanto).

## Refazer a página

Os quadros foram movidos para a página "Portfolio" e agora são editados à mão. O plugin que os criou está no commit 66d3ba7.
