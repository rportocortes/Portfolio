import { expect, it } from 'vitest'
import { LINHAS, nivel } from './onda'

const colunas = Array.from({ length: 200 }, (_, x) => x)
const media = (y: number, s: number) =>
  colunas.reduce((soma, x) => soma + nivel(x, y, s), 0) / colunas.length

it('começa no preto e termina no branco em qualquer momento da onda', () => {
  for (const s of [0, 3, 10, 60]) {
    expect(media(0, s)).toBeLessThan(0.3)
    expect(media(LINHAS - 1, s)).toBeGreaterThan(3.7)
  }
})

it('se move devagar: poucos quadrados mudam de um quadro para o outro, e só para a cor vizinha', () => {
  let mudaram = 0
  for (let y = 0; y < LINHAS; y++)
    for (const x of colunas) {
      const passo = Math.abs(nivel(x, y, 5.05) - nivel(x, y, 5))
      expect(passo).toBeLessThanOrEqual(1)
      mudaram += passo
    }
  expect(mudaram).toBeGreaterThan(0)
  expect(mudaram / (LINHAS * colunas.length)).toBeLessThan(0.05)
})
