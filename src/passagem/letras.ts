import { pintarLetras } from './pixels'

/** Letras já desenhadas em um canvas, para recortar os quadrados. */
type Molde = { chave: string; forma: HTMLCanvasElement; grade: HTMLCanvasElement }
const moldes = new WeakMap<HTMLCanvasElement, Molde>()

/** Desenha as letras do elemento no lugar exato em que a página as mostra. */
function criarMolde(alvo: HTMLElement, tela: HTMLCanvasElement, chave: string): Molde {
  const forma = document.createElement('canvas')
  ;[forma.width, forma.height] = [tela.width, tela.height]
  const base = tela.getBoundingClientRect()
  const escala = tela.width / base.width
  const estilo = getComputedStyle(alvo)
  const ctx = forma.getContext('2d')!
  ctx.scale(escala, escala)
  ctx.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`
  ctx.fillStyle = '#fff'
  // Letra por letra, pela posição medida: respeita espaçamento, ajuste da fonte e quebra de linha.
  const faixa = document.createRange()
  const nos = document.createTreeWalker(alvo, NodeFilter.SHOW_TEXT)
  while (nos.nextNode()) {
    const no = nos.currentNode as Text
    for (let i = 0; i < no.length; i++) {
      faixa.setStart(no, i)
      faixa.setEnd(no, i + 1)
      const r = faixa.getClientRects()[0]
      if (!r?.width || !no.data[i].trim()) continue
      const { fontBoundingBoxAscent: sobe } = ctx.measureText(no.data[i])
      ctx.fillText(no.data[i], r.left - base.left, r.top - base.top + sobe)
    }
  }
  return { chave, forma, grade: document.createElement('canvas') }
}

/** Enche de branco, quadrado por quadrado, a parte `p` (0 a 1) das letras do elemento. */
export function encherLetras(alvo: HTMLElement, tela: HTMLCanvasElement, p: number, lado: number) {
  const ctx = tela.getContext('2d')
  if (!ctx) return
  const escala = Math.min(2, window.devicePixelRatio || 1)
  const [w, h] = [tela.clientWidth, tela.clientHeight]
  // Um molde feito antes de a fonte chegar sairia com outras letras: entra na chave.
  const { font } = getComputedStyle(alvo)
  const chave = `${w}x${h}x${escala} ${document.fonts.check(font)} ${alvo.textContent}`
  let molde = moldes.get(tela)
  if (molde?.chave !== chave) {
    ;[tela.width, tela.height] = [Math.round(w * escala), Math.round(h * escala)]
    molde = criarMolde(alvo, tela, chave)
    moldes.set(tela, molde)
  }
  const { forma, grade } = molde
  const [colunas, linhas] = [Math.ceil(w / lado), Math.ceil(h / lado)]
  if (grade.width !== colunas || grade.height !== linhas)
    [grade.width, grade.height] = [colunas, linhas]
  const pontos = grade.getContext('2d')!
  const imagem = pontos.createImageData(colunas, linhas)
  pintarLetras(new Uint32Array(imagem.data.buffer), colunas, linhas, p)
  pontos.putImageData(imagem, 0, 0)

  ctx.globalCompositeOperation = 'source-over'
  ctx.clearRect(0, 0, tela.width, tela.height)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(grade, 0, 0, colunas * lado * escala, linhas * lado * escala)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.drawImage(forma, 0, 0)
}
