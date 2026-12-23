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

const RASTRO = 14
const PERCURSO = LINHAS + RASTRO + 6
const VOLTA = 3.84

/** Número fixo entre 0 e 1 para cada par: sorteia as colunas sem mudar de um quadro para o outro. */
const sorte = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453
  return v - Math.floor(v)
}

/** Quanto o pingo da coluna escurece esta linha: mais forte na ponta, sumindo ao longo do rastro. */
function pingo(x: number, y: number, segundos: number) {
  const tempo = segundos / VOLTA + sorte(x, 1)
  // A cada volta, outras colunas são sorteadas.
  if (sorte(x, Math.floor(tempo) + 2) > 0.6) return 0
  const atras = (tempo % 1) * PERCURSO - 6 - y
  return atras >= 0 && atras < RASTRO ? 1 - atras / RASTRO : 0
}

/** Cor (0 a 4) do quadrado na coluna x e linha y. A chuva some nas bordas, para não cortar a passagem. */
export function nivel(x: number, y: number, segundos: number) {
  const altura = (y + 0.5) / LINHAS
  const valor = altura * 4 - 1.5 * pingo(x, y, segundos) * Math.sqrt(Math.sin(Math.PI * altura))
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
