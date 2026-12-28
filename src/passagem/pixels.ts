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
  /** Desenho em que a chuva assenta, no lugar da última cor. */
  destino?: Uint32Array,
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
      const i = l * colunas + c
      pontos[i] = destino && nivel >= ultima ? destino[i] : cores[Math.min(ultima, nivel)]
    }
  }
}

const NOITE = cor(10, 10, 12)
const BRANCO = cor(255, 255, 255)
const GELO = cor(238, 244, 254)
/** Cores de cima para baixo na passagem entre duas seções. */
export const BORDAS = {
  azulParaBranco: [AZUL, MEDIO, CLARO, BRANCO],
  brancoComAzul: [BRANCO, CLARO, BRANCO],
  paraGelo: [BRANCO, CLARO, GELO],
  paraNoite: [GELO, CLARO, MEDIO, AZUL, NOITE],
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

/** Linhas que a crista ocupa: abaixo de `nivel + CRISTA` é sempre azul liso. */
export const CRISTA = 5
const NOITE_AZUL = [NOITE, cor(20, 46, 96), AZUL, MEDIO, AZUL]

type Mare = {
  colunas: number
  linhas: number
  /** Linha em que o azul começa. Acima é noite. */
  nivel: number
  /** Quantas linhas a maré sobe a mais do lado esquerdo. */
  subida: number
  /** Até que parte da largura ela fica alta, antes de descer. Sem isso, desce desde a borda. */
  patamar?: number
  segundos: number
}

/** Pinta a maré de Sobre mim: noite em cima, azul embaixo, com uma crista que ondula devagar. */
export function pintarMare(
  pontos: Uint32Array,
  { colunas, linhas, nivel, subida, patamar, segundos }: Mare,
) {
  for (let c = 0; c < colunas; c++) {
    // As ondas só sobem a partir do nível: o que está embaixo dele fica sempre azul.
    const onda = 6 * ruido(c * 0.06 + segundos * 0.2, segundos * 0.12)
    const x = c / colunas
    const altura = patamar === undefined ? 1 - 2 * x : Math.min(1, 1 - (x - patamar) / 0.14)
    const degrau = subida * suave(Math.max(0, altura))
    const topo = nivel - onda - degrau + 2 * sorte(c, 9) - 2
    for (let l = 0; l < linhas; l++) {
      const t = (l - topo) / CRISTA
      const n = t <= 0 ? 0 : Math.min(4, Math.floor(t * 4 + BAYER[(l % 4) * 4 + (c % 4)]))
      pontos[l * colunas + c] = NOITE_AZUL[n]
    }
  }
}

const AZUL_BRANCO = [0, AZUL, MEDIO, CLARO, BRANCO]
/** Sobre o azul liso, a crista azul apagaria as letras: vai direto do azul-claro ao branco. */
const CLARO_BRANCO = [0, 0, CLARO, CLARO, BRANCO]

/**
 * A mesma maré de Sobre mim, subindo por dentro das letras: crista azul que ondula, branco embaixo.
 * Sobe primeiro do lado esquerdo. Em `p` 0 não há nada, em 1 está tudo branco.
 */
export function pintarLetras(
  pontos: Uint32Array,
  colunas: number,
  linhas: number,
  p: number,
  segundos: number,
  sobreAzul = false,
) {
  const cores = sobreAzul ? CLARO_BRANCO : AZUL_BRANCO
  const onda = Math.min(6, linhas * 0.25)
  const inclina = linhas * 0.3
  const curso = linhas + CRISTA + onda + inclina + 2
  for (let c = 0; c < colunas; c++) {
    const atraso =
      onda * ruido(c * 0.06 + segundos * 0.2, segundos * 0.12) +
      inclina * (c / colunas) +
      2 * sorte(c, 9)
    const topo = linhas - p * curso + atraso
    for (let l = 0; l < linhas; l++) {
      const t = (l - topo) / CRISTA
      const n = t <= 0 ? 0 : Math.min(4, Math.floor(t * 4 + BAYER[(l % 4) * 4 + (c % 4)]))
      pontos[l * colunas + c] = cores[n]
    }
  }
}
