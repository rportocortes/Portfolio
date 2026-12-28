import { expect, it } from 'vitest'
import { letraNoCiclo } from './ciclo'

it('a letra surge, fica inteira, some aos poucos e volta a surgir', () => {
  const opacidades = Array.from({ length: 90 }, (_, i) => letraNoCiclo(i * 100, 0).opacidade)
  const some = opacidades.indexOf(0, 5)
  expect(opacidades[0]).toBe(0)
  expect(opacidades[10]).toBe(1)
  expect(some).toBeGreaterThan(25)
  expect(opacidades.slice(some).includes(1)).toBe(true)
  expect(opacidades.some((o) => o > 0 && o < 1)).toBe(true)
})

it('as letras entram uma depois da outra', () => {
  expect(letraNoCiclo(200, 0).opacidade).toBeGreaterThan(letraNoCiclo(200, 2).opacidade)
})

it('quando está inteira, a letra não fica embaralhada', () => {
  expect(letraNoCiclo(1000, 0)).toEqual({ opacidade: 1, embaralhada: false })
})
