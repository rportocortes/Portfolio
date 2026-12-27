const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

// Cores em ABGR, como o canvas guarda na memória. Cada passagem vai da primeira à última.
const cor = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
const AZUL = cor(31, 95, 200)
const MEDIO = cor(59, 128, 232)
const CLARO = cor(143, 189, 251)
export const CORES = {
  // Começa transparente: o que está atrás aparece até cada quadrado chegar.
  inicio: [0, AZUL, MEDIO, CLARO, cor(255, 255, 255)],
  contato: [0, CLARO, MEDIO, AZUL],
}
export type Tipo = keyof typeof CORES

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

/** Quanto da passagem cada quadrado leva para trocar todas as cores. */
const FAIXA = 0.3

/** Vez de cada coluna: despenca na sua velocidade, e as vizinhas andam parecido. */
const largada = (c: number, segundos: number) =>
  0.3 * sorte(c, 3) + 0.2 * ruido(c * 0.09, 4) + 0.02 * Math.sin(segundos * 2 + c)

/** Pinta a chuva no ponto `p` (0 a 1): em 0 nada foi trocado, em 1 tudo já tem a última cor. */
export function pintar(
  pontos: Uint32Array,
  colunas: number,
  linhas: number,
  p: number,
  segundos: number,
  tipo: Tipo,
) {
  const cores = CORES[tipo]
  const ultima = cores.length - 1
  const frente = p * (1 + FAIXA)
  for (let c = 0; c < colunas; c++) {
    const vez = largada(c, segundos)
    for (let l = 0; l < linhas; l++) {
      const t = (frente - vez - (0.5 * (l + 0.5)) / linhas) / FAIXA
      const nivel =
        t <= 0 ? 0 : t >= 1 ? ultima : Math.floor(t * ultima + BAYER[(l % 4) * 4 + (c % 4)])
      pontos[l * colunas + c] = cores[Math.min(ultima, nivel)]
    }
  }
}

const NOITE = cor(10, 10, 12)
const BRANCO = cor(255, 255, 255)
const GELO = cor(238, 244, 254)
/** Cores de cima para baixo na passagem entre duas seções. */
export const BORDAS = {
  brancoComAzul: [BRANCO, CLARO, BRANCO],
  paraGelo: [BRANCO, CLARO, GELO],
  paraNoite: [GELO, CLARO, MEDIO, AZUL, NOITE],
  paraBranco: [NOITE, AZUL, MEDIO, CLARO, BRANCO],
  geloParaBranco: [GELO, CLARO, BRANCO],
}
export type TipoBorda = keyof typeof BORDAS

/**
 * Pinta a passagem entre seções: uma maré lenta, que ondula de lado e nunca cai como a chuva.
 * A primeira linha é sempre a cor de cima e a última, a de baixo.
 */
export function pintarBorda(
  pontos: Uint32Array,
  colunas: number,
  linhas: number,
  segundos: number,
  tipo: TipoBorda,
) {
  const cores = BORDAS[tipo]
  const ultima = cores.length - 1
  for (let c = 0; c < colunas; c++) {
    const onda = ruido(c * 0.055 + segundos * 0.22, segundos * 0.1)
    for (let l = 0; l < linhas; l++) {
      const brilho = 0.1 * Math.sin(segundos * 1.1 + sorte(c, l) * 6.28)
      const t = (l / (linhas - 1) - 0.08 - 0.4 * onda) / 0.44 + brilho
      const nivel =
        t <= 0 ? 0 : t >= 1 ? ultima : Math.floor(t * ultima + BAYER[(l % 4) * 4 + (c % 4)])
      pontos[l * colunas + c] = cores[Math.min(ultima, nivel)]
    }
  }
}

/** Enche de azul da esquerda para a direita, na direção da leitura. Em 0 nada, em 1 tudo. */
export function pintarLeitura(pontos: Uint32Array, colunas: number, linhas: number, p: number) {
  for (let c = 0; c < colunas; c++) {
    const t = (p * 1.3 - c / colunas) / 0.3
    for (let l = 0; l < linhas; l++)
      pontos[l * colunas + c] = t > BAYER[(l % 4) * 4 + (c % 4)] ? AZUL : 0
  }
}
