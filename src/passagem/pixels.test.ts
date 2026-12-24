import { expect, it } from 'vitest'
import { CORES, pintar, type Tipo } from './pixels'

const [COLUNAS, LINHAS] = [160, 80]
function quadro(p: number, segundos: number, tipo: Tipo = 'inicio') {
  const pontos = new Uint32Array(COLUNAS * LINHAS)
  pintar(pontos, COLUNAS, LINHAS, p, segundos, tipo)
  return pontos
}
const trocados = (pontos: Uint32Array) => pontos.filter((v) => v !== 0).length

it.each(['inicio', 'contato'] as const)('%s: começa sem nada e termina toda coberta', (tipo) => {
  for (const s of [0, 3, 60]) {
    expect(trocados(quadro(0, s, tipo))).toBe(0)
    expect(new Set(quadro(1, s, tipo))).toEqual(new Set([CORES[tipo].at(-1)]))
  }
})

it('avança com a rolagem e cai de cima para baixo', () => {
  const avanco = [0.2, 0.4, 0.6].map((p) => trocados(quadro(p, 1)))
  expect(avanco[0]).toBeGreaterThan(0)
  expect(avanco[1]).toBeGreaterThan(avanco[0])
  expect(avanco[2]).toBeGreaterThan(avanco[1])
  const meio = quadro(0.4, 1)
  const metade = meio.length / 2
  expect(trocados(meio.slice(0, metade))).toBeGreaterThan(trocados(meio.slice(metade)))
})

it('continua viva com a rolagem parada', () => {
  expect(quadro(0.5, 1)).not.toEqual(quadro(0.5, 1.5))
})
