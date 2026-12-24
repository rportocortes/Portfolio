const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]
const TRANSPARENTE = [0, 0, 0, 0]
const AZUL = [31, 95, 200, 255]
const AZUL_MEDIO = [59, 128, 232, 255]
const AZUL_CLARO = [143, 189, 251, 255]
const BRANCO = [255, 255, 255, 255]

/** As duas passagens da página, de cima para baixo. */
export const PASSAGENS = {
  // Em cima é transparente: o nome aparece atrás.
  inicio: { linhas: 32, cores: [TRANSPARENTE, AZUL, AZUL_MEDIO, AZUL_CLARO, BRANCO] },
  contato: { linhas: 24, cores: [BRANCO, AZUL_CLARO, AZUL_MEDIO, AZUL] },
}
export type Tipo = keyof typeof PASSAGENS

const RASTRO = 14
const VOLTA = 3.84

/** Número fixo entre 0 e 1 para cada par: sorteia as colunas sem mudar de um quadro para o outro. */
const sorte = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453
  return v - Math.floor(v)
}

/** Quanto o pingo da coluna puxa esta linha para a cor de cima: mais forte na ponta, sumindo ao longo do rastro. */
function pingo(x: number, y: number, segundos: number, linhas: number) {
  const tempo = segundos / VOLTA + sorte(x, 1)
  // A cada volta, outras colunas são sorteadas.
  if (sorte(x, Math.floor(tempo) + 2) > 0.6) return 0
  const atras = (tempo % 1) * (linhas + RASTRO + 6) - 6 - y
  return atras >= 0 && atras < RASTRO ? 1 - atras / RASTRO : 0
}

/** Cor (posição na lista) do quadrado na coluna x e linha y. A chuva some nas bordas, para não cortar a passagem. */
export function nivel(x: number, y: number, segundos: number, tipo: Tipo) {
  const { linhas, cores } = PASSAGENS[tipo]
  const ultima = cores.length - 1
  const altura = (y + 0.5) / linhas
  const valor =
    altura * ultima - 1.5 * pingo(x, y, segundos, linhas) * Math.sqrt(Math.sin(Math.PI * altura))
  return Math.min(ultima, Math.max(0, Math.floor(valor + (BAYER[y % 4][x % 4] + 0.5) / 16)))
}

/** Pinta um quadro da passagem: cada ponto do canvas é um quadrado na tela. */
export function pintar(ctx: CanvasRenderingContext2D, segundos: number, tipo: Tipo) {
  const { linhas, cores } = PASSAGENS[tipo]
  const { width } = ctx.canvas
  const imagem = ctx.createImageData(width, linhas)
  for (let y = 0; y < linhas; y++)
    for (let x = 0; x < width; x++)
      imagem.data.set(cores[nivel(x, y, segundos, tipo)], (y * width + x) * 4)
  ctx.putImageData(imagem, 0, 0)
}
