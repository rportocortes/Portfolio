# Abertura do site

> **Substituído em 2026-12-27** pela [direção 04](04-mare-de-pixels.md), a pedido da pessoa. Fica como registro.

Estado em 2026-12-23: protótipo no Figma (arquivo "Trabalhos", página "Portfolio"), aguardando validação. Substitui, na abertura, o efeito em pixels do [MVP](02-direcao-mvp.md), se for aprovada.

## Pedido

A pessoa quer, ao abrir o site, o estilo da abertura do Stas Bondar: tela escura e o nome que aparece onde o mouse passa, sem a demora do original.

## Como a referência funciona

- Texto que se embaralha até formar a frase (GSAP ScrambleText).
- Letras em SVG, só com contorno.
- Simulação de fluido em WebGL que segue o mouse, visível dentro das letras e quase invisível fora delas. O rastro perde 5% da força por quadro.

## Nossa versão

| Parte           | Regra                                                                |
| --------------- | -------------------------------------------------------------------- |
| Fundo e luz     | `#0A0A0C`, luz de `#3B80E8` para `#1F5FC8`                           |
| Frase           | Embaralha por 0,4 s                                                  |
| Nome            | Contorno sempre visível; a luz varre o nome uma vez, logo na entrada |
| Mouse           | Acende em 0,12 s e some em 1,4 s                                     |
| Fora das letras | 7% da luz, como fumaça                                               |
| Menu e botões   | Na tela desde o início                                               |

O Figma aproxima o fluido com 360 áreas sensíveis ao mouse. No site, a luz deve ser uma simulação própria em WebGL. Em toque, só a varredura; com `prefers-reduced-motion`, nome aceso e parado.

O plugin em `figma-plugin/` refaz a abertura e as landings (computador e celular) da página "Portfolio" a partir do site no ar em localhost:5174: rode `extrair.mjs`, depois `imagens.py`, e execute no Figma o `code.js` gerado. O gerador do MVP está no commit 66d3ba7.

## Mudanças depois de ver em código (23/12/2026)

Estas regras valem no lugar das anteriores quando houver diferença.

- A primeira tela é só o nome, no centro, e um "Scroll Down" colado no último "o", que aparece, some aos poucos e volta até a pessoa rolar. O nome nunca se move: nem com o mouse, nem com a rolagem. Ela fica sozinha: menu, frase e botões ficam em uma segunda tela, branca. Com a rolagem, uma chuva de pixels cai por cima do nome, coluna por coluna, do preto pelos três azuis até o branco, e a tela fica parada. Aí o início aparece inteiro, de uma vez (0,4 s), e fica parado por mais um trecho de rolagem antes de a página seguir. A página nunca segura a rolagem. Se a rolagem para no meio, os quadrados continuam se mexendo; com movimento reduzido, não há chuva e uma tela vem depois da outra. O mouse só acende o nome com a página toda no topo.
- O fundo é preto neutro (`#0A0A0C`). Apagado, o nome é só um contorno duplo, cerca de 15 tons acima do fundo. As letras são lisas: o volume vem do degradê da luz e da segunda camada do contorno.
- Na entrada, o contorno se desenha letra por letra em 1 segundo, junto com a varredura de luz.
- Pelo teclado, o primeiro Tab leva ao menu da segunda tela. Com movimento reduzido, a frase já aparece pronta.
- Fora das letras, o mouse deixa um véu cinza neutro, cerca de 10 tons acima do fundo, que some em menos de 1 segundo.

## Resto da página

- A segunda tela é mínima e sem animação: um parágrafo de tamanho normal sobre o Rafael, "Falar comigo" e o currículo. Não há foto.
- O cabeçalho fica só no início e tem o nome, Projetos, Contato e a troca de idioma. Ele não acompanha a rolagem.
- A página existe em português e inglês (`src/textos.ts`). A escolha fica guardada no navegador. O currículo em PDF só existe em português, e o botão em inglês avisa isso.
- Depois: Como posso ajudar (três serviços lado a lado, com títulos que se enchem de azul da esquerda para a direita conforme a rolagem), Tecnologias (separadas por tipo, em fundo escuro), Trajetória (linha do tempo, só trabalho), Formação (faculdade e certificados), Projetos e Contato.
- Entre as seções, uma faixa de pixels leva a cor de uma para a outra e ondula devagar de lado, só enquanto está na tela. Não cai como a chuva, que fica só no início e no contato.
- Projetos é uma lista com nomes grandes. Com o mouse em cima, a imagem segue o ponteiro com os tempos e curvas medidos no site de Dennis Snellenberg, em tamanho menor. No toque, a imagem fica dentro da lista. No Figma, ela aparece no meio da linha, porque lá não dá para seguir o ponteiro.
- No fim de Projetos, a lista para inteira na tela por um trecho de rolagem. Só então a mesma chuva cai do branco para o azul `#1F5FC8` e o Contato aparece no lugar, centralizado.

## Rolagem

- Com a rodinha do mouse, a página desliza até parar (`src/rolagem.ts`). Toque, touchpad e teclado ficam com o navegador.
- Clique, tecla ou toque interrompe o deslize. Com movimento reduzido, ele não liga.

## Tela de carregamento

- Só a porcentagem, grande e no canto de cima à direita, com os dígitos girando como um contador, em branco sobre o azul `#1F5FC8`, antes da abertura. Dura cerca de 1,1 segundo e sobe como cortina de borda curva (ritmo do Dennis Snellenberg).
- Passa de 90% só quando a fonte e a luz estão prontas. Se algo travar, abre em 4 segundos.
- O nome começa a se desenhar com a cortina subindo. Com movimento reduzido, não há essa tela.
