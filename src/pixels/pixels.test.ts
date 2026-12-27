import { expect, it } from 'vitest'
import { CORES, CRISTA, pintarLeitura, pintarLuz, pintarMare, type Mare } from './pixels'

const [COLUNAS, LINHAS] = [120, 80]
const linha = (pontos: Uint32Array, l: number) =>
  new Set(pontos.slice(l * COLUNAS, (l + 1) * COLUNAS))
function mare(mudanca: Partial<Mare> = {}) {
  const pontos = new Uint32Array(COLUNAS * LINHAS)
  pintarMare(pontos, {
    colunas: COLUNAS,
    linhas: LINHAS,
    nivel: 40,
    subida: 0,
    praia: 65,
    segundos: 1,
    ...mudanca,
  })
  return pontos
}

it.each([0, 7, 90, 3600])('aos %i s, vai da noite ao branco sem abrir emenda', (segundos) => {
  const pontos = mare({ segundos, subida: 12 })
  expect(linha(pontos, 0)).toEqual(new Set([CORES.noite]))
  expect(linha(pontos, LINHAS - 1)).toEqual(new Set([CORES.branco]))
})

it.each([0, 7, 90, 3600])('aos %i s, abaixo da crista o azul é cheio, para o texto', (segundos) => {
  const pontos = mare({ segundos, subida: 12 })
  for (let l = 40 + CRISTA; l < 65; l++) expect(linha(pontos, l)).toEqual(new Set([CORES.azul]))
})

it('cobre a tela toda de azul quando o nível está acima dela', () => {
  expect(new Set(mare({ nivel: -CRISTA, praia: LINHAS + 9 }))).toEqual(new Set([CORES.azul]))
})

it('ondula com o tempo', () => {
  expect(mare({ segundos: 1 })).not.toEqual(mare({ segundos: 4 }))
})

it('a luz só pinta onde ela está', () => {
  const luz = new Float32Array(COLUNAS * 4)
  luz[0] = 1
  const pontos = new Uint32Array(luz.length)
  pintarLuz(pontos, COLUNAS, luz)
  expect(pontos[0]).toBe(CORES.medio)
  expect(pontos.filter(Boolean)).toHaveLength(1)
})

it('a leitura enche da esquerda para a direita', () => {
  const cheios = (p: number) => {
    const pontos = new Uint32Array(COLUNAS * 8)
    pintarLeitura(pontos, COLUNAS, 8, p)
    return pontos
  }
  expect(cheios(0).filter(Boolean)).toHaveLength(0)
  expect(cheios(1).filter(Boolean)).toHaveLength(COLUNAS * 8)
  const meio = cheios(0.5)
  expect(meio[0]).not.toBe(0)
  expect(meio[COLUNAS - 1]).toBe(0)
})
