export const LINHAS = 32

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]
// Do nome (transparente) ao branco, passando pelos três azuis da paleta.
const CORES = [
  [0, 0, 0, 0],
  [31, 95, 200, 255],
  [59, 128, 232, 255],
  [143, 189, 251, 255],
  [255, 255, 255, 255],
]

/** Cor (0 a 4) do quadrado na coluna x e linha y. A onda some nas bordas, para não cortar a passagem. */
export function nivel(x: number, y: number, segundos: number) {
  const altura = (y + 0.5) / LINHAS
  const onda =
    0.6 * Math.sin(x * 0.055 + segundos * 0.7) +
    0.4 * Math.sin(x * 0.13 - segundos * 0.5 + y * 0.12)
  const valor = altura * 4 + onda * 0.75 * Math.sin(Math.PI * altura)
  return Math.min(4, Math.max(0, Math.floor(valor + (BAYER[y % 4][x % 4] + 0.5) / 16)))
}

/** Pinta um quadro da passagem: cada ponto do canvas é um quadrado na tela. */
export function pintar(ctx: CanvasRenderingContext2D, segundos: number) {
  const { width } = ctx.canvas
  const imagem = ctx.createImageData(width, LINHAS)
  for (let y = 0; y < LINHAS; y++)
    for (let x = 0; x < width; x++)
      imagem.data.set(CORES[nivel(x, y, segundos)], (y * width + x) * 4)
  ctx.putImageData(imagem, 0, 0)
}
