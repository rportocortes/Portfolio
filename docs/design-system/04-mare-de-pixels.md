# Maré de pixels

Direção da página inteira desde 2026-12-27. Substitui a [03](03-abertura.md). Pedido da pessoa: uma abertura só, que diga quem é o Rafael sem rolar, projetos em destaque e pixels só onde têm impacto.

## A ideia

O azul do carregamento não sai de cena: ele escoa em pixels e vira a maré embaixo do nome. No fim da página, a maré volta e cobre a noite, no contato.

## Ordem

Abertura, Projetos, Sobre mim, Experiência e formação, Tecnologias, Contato. O menu fica só na abertura.

## Regras

| Parte      | Regra                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Abertura   | Nome, cargo, resumo, dois botões e menu cabem na primeira tela em todos os tamanhos. O texto só fica sobre azul liso (contraste de 5,95:1) |
| Pixels     | Quadrados de 12 px (8 px até 700 px de largura). Pixels grandes só na abertura e no contato                                                |
| Cursor     | Acende as letras do nome em pixels. Não muda a cor do texto pequeno                                                                        |
| Projetos   | Cada painel mostra um caminho real, que se acende ao entrar na tela. O texto fica sempre legível, mesmo apagado                            |
| Sobre      | A frase se enche de azul conforme a rolagem                                                                                                |
| Tecnologia | As quatro principais em letras grandes. As outras, por tipo                                                                                |

## Movimento

Uma curva só (`--curva`), 0,9 s de entrada e 0,09 s entre um item e o próximo. Títulos sobem de dentro de uma máscara (`.mascara`), o resto surge (`.surge`). Botões e linhas enchem em degraus de pixel. Nada segura a rolagem.

Com movimento reduzido não há carregamento, a maré fica parada e os caminhos já aparecem completos. As telas em pixels param quando saem da vista.
