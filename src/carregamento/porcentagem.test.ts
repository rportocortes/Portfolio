import { expect, it } from 'vitest'
import { DURACAO, LIMITE, porcentagem, rodas } from './porcentagem'

it('vai de 0 a 100 no tempo previsto quando a página está pronta', () => {
  expect(porcentagem(0, true)).toBe(0)
  expect(porcentagem(DURACAO / 2, true)).toBeGreaterThan(40)
  expect(porcentagem(DURACAO, true)).toBe(100)
})

it('espera em 90 enquanto a página não está pronta', () => {
  expect(porcentagem(DURACAO * 2, false)).toBe(90)
})

it('abre no tempo limite mesmo que algo trave', () => {
  expect(porcentagem(LIMITE, false)).toBe(100)
})

it('as rodas mostram o número certo e a dezena gira na virada', () => {
  expect(rodas(0)).toEqual([0, 0, 0])
  expect(rodas(87)).toEqual([0, 8, 7])
  expect(rodas(100)).toEqual([1, 0, 0])
  expect(rodas(39.5)[1]).toBeCloseTo(3.5)
})
