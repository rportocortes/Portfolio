const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const limiar = (c: number, l: number) => BAYER[(l & 3) * 4 + (c & 3)]

// Cores em ABGR, como o canvas guarda na memória.
const cor = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
export const CORES = {
  noite: cor(10, 10, 12),
  fundo: cor(20, 46, 96),
  azul: cor(31, 95, 200),
  medio: cor(59, 128, 232),
  claro: cor(143, 189, 251),
  branco: cor(255, 255, 255),
}
const { noite, fundo, azul, medio, claro, branco } = CORES

const sorte = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453
  return v - Math.floor(v)
}
const suave = (t: number) => t * t * (3 - 2 * t)

/** Ruído contínuo de 0 a 1: manchas macias, sem saltos. */
function ruido(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)]
  const [u, v] = [suave(x - i), suave(y - j)]
  const cima = sorte(i, j) * (1 - u) + sorte(i + 1, j) * u
  const baixo = sorte(i, j + 1) * (1 - u) + sorte(i + 1, j + 1) * u
  return cima * (1 - v) + baixo * v
}

/** Linhas que a crista ocupa: abaixo de `nivel + CRISTA` é sempre azul cheio. */
export const CRISTA = 5
const NOITE_AZUL = [noite, fundo, azul, medio, azul]
const AZUL_BRANCO = [azul, medio, claro, branco]
const LUZ_NO_FUNDO = [noite, fundo, azul]

export type Mare = {
  colunas: number
  linhas: number
  /** Linha em que o azul começa. Acima é noite. */
  nivel: number
  /** Quantas linhas a maré sobe a mais do lado esquerdo. */
  subida: number
  /** Linha em que o azul se desfaz em branco, ou além de `linhas` para não se desfazer. */
  praia: number
  segundos: number
  /** Luz do cursor em cada quadrado, de 0 a 1. */
  luz?: Float32Array
}

/** Pinta a maré: noite em cima, azul embaixo, com uma crista que ondula devagar. */
export function pintarMare(pontos: Uint32Array, m: Mare) {
  const { colunas, linhas, nivel, subida, praia, segundos, luz } = m
  for (let c = 0; c < colunas; c++) {
    const x = c / colunas
    // As ondas só sobem a partir do nível: o que está embaixo dele fica sempre azul.
    const onda = 6 * ruido(c * 0.06 + segundos * 0.2, segundos * 0.12)
    const topo = nivel - onda - subida * suave(Math.max(0, 1 - x / 0.5)) + 2 * sorte(c, 9) - 2
    const areia = praia + 3 * ruido(c * 0.08 - segundos * 0.15, 5)
    for (let l = 0; l < linhas; l++) {
      const i = l * colunas + c
      const b = limiar(c, l)
      const t = (l - topo) / CRISTA
      if (t < 1) {
        const n = t <= 0 ? 0 : Math.min(4, Math.floor(t * 4 + b))
        const brilho = luz && n < 2 ? Math.min(2, Math.floor(luz[i] * 2 + b * 0.98)) : 0
        pontos[i] = brilho ? LUZ_NO_FUNDO[brilho] : NOITE_AZUL[n]
      } else {
        const n = Math.floor(((l - areia) / 7) * 3 + b)
        pontos[i] = AZUL_BRANCO[Math.min(3, Math.max(0, n))]
      }
    }
  }
}

/** Pinta a luz do cursor por cima das letras. Onde não há luz, fica transparente. */
export function pintarLuz(pontos: Uint32Array, colunas: number, luz: Float32Array) {
  for (let i = 0; i < pontos.length; i++) {
    const n = Math.floor(luz[i] * 2 + limiar(i % colunas, (i / colunas) | 0) * 0.98)
    pontos[i] = n <= 0 ? 0 : n === 1 ? claro : medio
  }
}

/** Enche de azul da esquerda para a direita, na direção da leitura. Em 0 nada, em 1 tudo. */
export function pintarLeitura(pontos: Uint32Array, colunas: number, linhas: number, p: number) {
  for (let c = 0; c < colunas; c++) {
    const t = (p * 1.3 - c / colunas) / 0.3
    for (let l = 0; l < linhas; l++) pontos[l * colunas + c] = t > limiar(c, l) ? azul : 0
  }
}
