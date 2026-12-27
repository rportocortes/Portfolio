import { expect, it } from 'vitest'
import {
  BORDAS,
  CORES,
  CRISTA,
  pintar,
  pintarBorda,
  pintarLetras,
  pintarMare,
  type Tipo,
  type TipoBorda,
} from './pixels'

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

it.each(Object.keys(BORDAS) as TipoBorda[])('faixa %s: ondula sem abrir emenda', (tipo) => {
  const faixa = (segundos: number) => {
    const pontos = new Uint32Array(COLUNAS * 16)
    pintarBorda(pontos, COLUNAS, 16, segundos, tipo)
    return pontos
  }
  for (const s of [0, 7, 90, 3600]) {
    expect(new Set(faixa(s).slice(0, COLUNAS))).toEqual(new Set([BORDAS[tipo][0]]))
    expect(new Set(faixa(s).slice(-COLUNAS))).toEqual(new Set([BORDAS[tipo].at(-1)]))
  }
  // Leve: em um décimo de segundo quase nada muda, mas em alguns segundos a onda andou.
  const mudou = (a: number, b: number) => {
    const depois = faixa(b)
    return faixa(a).filter((v, i) => v !== depois[i]).length / depois.length
  }
  expect(mudou(5, 5.1)).toBeLessThan(0.05)
  expect(mudou(5, 9)).toBeGreaterThan(0.05)
})

it('a chuva do início assenta na maré: noite em cima, azul liso embaixo', () => {
  const mare = (segundos: number) => {
    const pontos = new Uint32Array(COLUNAS * LINHAS)
    pintarMare(pontos, { colunas: COLUNAS, linhas: LINHAS, nivel: 40, subida: 12, segundos })
    return pontos
  }
  for (const s of [0, 7, 3600]) {
    const m = mare(s)
    expect(new Set(m.slice(0, COLUNAS)).size).toBe(1)
    // Abaixo da crista fica o texto: precisa ser sempre azul liso.
    expect(new Set(m.slice((40 + CRISTA) * COLUNAS))).toEqual(new Set([CORES.contato.at(-1)]))
    const chuva = new Uint32Array(COLUNAS * LINHAS)
    pintar(chuva, COLUNAS, LINHAS, 1, s, 'inicio', m)
    expect(chuva).toEqual(m)
  }
  expect(mare(1)).not.toEqual(mare(4))
})

it('a maré sobe por dentro das letras, de nada até tudo branco, e ondula', () => {
  const cheias = (p: number, segundos = 1) => {
    const pontos = new Uint32Array(COLUNAS * 30)
    pintarLetras(pontos, COLUNAS, 30, p, segundos)
    return pontos
  }
  for (const s of [0, 7, 3600]) {
    expect(trocados(cheias(0, s))).toBe(0)
    expect(new Set(cheias(1, s))).toEqual(new Set([CORES.inicio.at(-1)]))
  }
  const meio = cheias(0.5)
  expect(meio[0]).toBe(0)
  expect(meio[29 * COLUNAS]).not.toBe(0)
  // A crista passa pelos mesmos azuis da maré do fundo.
  expect(new Set(meio)).toEqual(new Set(CORES.inicio))
  expect(cheias(0.5, 1)).not.toEqual(cheias(0.5, 3))
})
