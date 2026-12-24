import { expect, it } from 'vitest'
import { PASSAGENS, nivel as cor, type Tipo } from './chuva'

const LINHAS = PASSAGENS.inicio.linhas
const nivel = (x: number, y: number, s: number, tipo: Tipo = 'inicio') => cor(x, y, s, tipo)
const colunas = Array.from({ length: 200 }, (_, x) => x)
const linhas = Array.from({ length: LINHAS }, (_, y) => y)
const media = (y: number, s: number) =>
  colunas.reduce((soma, x) => soma + nivel(x, y, s), 0) / colunas.length

it('começa no preto e termina no branco em qualquer momento da chuva', () => {
  for (const s of [0, 3, 10, 60]) {
    expect(media(0, s)).toBeLessThan(0.3)
    expect(media(LINHAS - 1, s)).toBeGreaterThan(3.7)
  }
})

it('é leve: poucos quadrados mudam de um quadro para o outro', () => {
  const mudaram = linhas.flatMap((y) =>
    colunas.filter((x) => nivel(x, y, 5.05) !== nivel(x, y, 5)),
  ).length
  expect(mudaram).toBeGreaterThan(0)
  expect(mudaram / (LINHAS * colunas.length)).toBeLessThan(0.08)
})

it('escorre para baixo: a parte escurecida desce com o tempo', () => {
  // Sem pingo, o quadrado fica na cor mais clara que ele alcança.
  const seca = (x: number, y: number) =>
    Math.max(...Array.from({ length: 40 }, (_, i) => nivel(x, y, i * 0.7)))
  const centro = (x: number, s: number) => {
    const molhadas = linhas.filter((y) => nivel(x, y, s) < seca(x, y))
    return molhadas.length ? molhadas.reduce((a, b) => a + b) / molhadas.length : null
  }
  let desceu = 0
  let subiu = 0
  for (const x of colunas) {
    const [antes, depois] = [centro(x, 5), centro(x, 5.6)]
    if (antes === null || depois === null) continue
    if (depois > antes) desceu++
    else if (depois < antes) subiu++
  }
  expect(desceu).toBeGreaterThan(20)
  expect(desceu).toBeGreaterThan(subiu * 5)
})

it('no contato, começa no branco e termina no azul', () => {
  const { linhas: total, cores } = PASSAGENS.contato
  const mediaContato = (y: number, s: number) =>
    colunas.reduce((soma, x) => soma + nivel(x, y, s, 'contato'), 0) / colunas.length
  for (const s of [0, 3, 10, 60]) {
    expect(mediaContato(0, s)).toBeLessThan(0.3)
    expect(mediaContato(total - 1, s)).toBeGreaterThan(cores.length - 1.3)
  }
})
