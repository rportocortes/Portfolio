import { semMovimento } from '../movimento'
import { CRISTA, pintarLuz, pintarMare } from './pixels'

const QUADRO_LENTO = 1000 / 20
const DESCIDA = 1500
const saida = (t: number) => 1 - (1 - t) ** 4

type Medida = { nivel: number; subida: number; praia: number }
type Opcoes = {
  /** Mede, em pixels da tela, onde ficam o começo do azul e o branco do fim. */
  medir: (rolagem: number) => Medida
  /** Canvas por cima das letras, que recebe a luz do cursor. */
  luz?: HTMLCanvasElement
  /** Começa toda azul e só escoa quando `escoar` é chamada. */
  cheia?: boolean
}

/** Liga a maré num canvas que cobre a seção. Só desenha enquanto está na tela. */
export function ligarMare(canvas: HTMLCanvasElement, { medir, luz, cheia }: Opcoes) {
  const secao = canvas.parentElement!
  const ctx = canvas.getContext('2d')
  const ctxLuz = luz?.getContext('2d')
  if (!ctx) return { escoar: () => undefined, desligar: () => undefined }
  const parada = semMovimento()

  let lado = 12
  let imagem = ctx.createImageData(1, 1)
  let brilho = new Float32Array(1)
  let acesa = false
  let inicio = cheia && !parada ? Infinity : -Infinity
  let quadro = 0
  let antes = 0
  let pintado = 0
  let visivel = true

  const redimensionar = () => {
    const { width, height } = secao.getBoundingClientRect()
    lado = width <= 700 ? 8 : 12
    const [w, h] = [Math.max(1, Math.ceil(width / lado)), Math.max(1, Math.ceil(height / lado))]
    for (const c of [canvas, luz]) {
      if (!c) continue
      ;[c.width, c.height] = [w, h]
      ;[c.style.width, c.style.height] = [`${w * lado}px`, `${h * lado}px`]
    }
    imagem = ctx.createImageData(w, h)
    brilho = new Float32Array(w * h)
    pintar(performance.now())
  }

  const pintar = (agora: number) => {
    const { width: colunas, height: linhas } = imagem
    const { top, height } = secao.getBoundingClientRect()
    const m = medir(Math.min(1, Math.max(0, -top / height)))
    // Na entrada, o azul da tela de carregamento desce até o lugar dele.
    const t = saida(Math.min(1, Math.max(0, (agora - inicio) / DESCIDA)))
    const nivel = -CRISTA + (m.nivel / lado + CRISTA) * t
    const pontos = new Uint32Array(imagem.data.buffer)
    pintarMare(pontos, {
      colunas,
      linhas,
      nivel,
      subida: m.subida / lado,
      praia: m.praia / lado,
      segundos: parada ? 0 : agora / 1000,
      luz: acesa ? brilho : undefined,
    })
    ctx.putImageData(imagem, 0, 0)
    if (ctxLuz && luz) {
      if (acesa) {
        // Só até os pés das letras: o texto dentro do azul não muda de cor.
        const ate = Math.max(0, Math.ceil(nivel) + CRISTA) * colunas
        pontos.fill(0)
        pintarLuz(pontos.subarray(0, ate), colunas, brilho)
        ctxLuz.putImageData(imagem, 0, 0)
      } else ctxLuz.clearRect(0, 0, colunas, linhas)
    }
  }

  const andar = (agora: number) => {
    quadro = requestAnimationFrame(andar)
    varrer(agora)
    // A maré sozinha é lenta: 20 quadros por segundo bastam. Com luz ou entrada, todos.
    const depressa = acesa || agora - inicio < DESCIDA
    if (!depressa && agora - pintado < QUADRO_LENTO) return
    const perda = Math.exp(-Math.min(0.1, (agora - antes) / 1000) * 2.6)
    antes = pintado = agora
    pintar(agora)
    if (!acesa) return
    acesa = false
    for (let i = 0; i < brilho.length; i++) {
      brilho[i] *= perda
      if (brilho[i] < 0.02) brilho[i] = 0
      else acesa = true
    }
    if (!acesa) ctxLuz?.clearRect(0, 0, imagem.width, imagem.height)
  }

  /** Risca a luz entre dois pontos, sem falhas quando o cursor anda depressa. */
  const riscar = (a: [number, number], b: [number, number]) => {
    const { width: w, height: h } = imagem
    const raio = lado === 8 ? 5 : 6.5
    const [ax, ay, bx, by] = [a[0] / lado, a[1] / lado, b[0] / lado, b[1] / lado]
    const [dx, dy] = [bx - ax, by - ay]
    const tamanho = dx * dx + dy * dy || 1
    const [x0, x1] = [Math.min(ax, bx) - raio, Math.max(ax, bx) + raio]
    const [y0, y1] = [Math.min(ay, by) - raio, Math.max(ay, by) + raio]
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, y1); y++)
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, x1); x++) {
        const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / tamanho))
        const longe = Math.hypot(x - ax - t * dx, y - ay - t * dy) / raio
        const forca = Math.max(0, 1.15 - longe * 1.15)
        const i = y * w + x
        if (forca > brilho[i]) brilho[i] = Math.min(1, forca)
      }
    acesa = true
  }

  let mouse: [number, number] | null = null
  const mover = (e: PointerEvent) => {
    const { left, top } = secao.getBoundingClientRect()
    const ponto: [number, number] = [e.clientX - left, e.clientY - top]
    if (mouse) riscar(mouse, ponto)
    mouse = ponto
  }
  const sair = () => {
    mouse = null
  }

  /** Na entrada, a luz atravessa o nome uma vez e mostra que ele acende, também no toque. */
  let varrido: [number, number] | null = null
  const varrer = (agora: number) => {
    const t = (agora - inicio - 900) / 1000
    if (!luz || t < 0 || t > 1) return
    const s = secao.getBoundingClientRect()
    const r = secao.querySelector('h1')!.getBoundingClientRect()
    const ponto: [number, number] = [
      r.left - s.left + r.width * t,
      r.top - s.top + r.height * (0.3 + 0.45 * t),
    ]
    if (varrido) riscar(varrido, ponto)
    varrido = ponto
  }

  const tamanho = new ResizeObserver(redimensionar)
  tamanho.observe(secao)
  const olho = new IntersectionObserver(([i]) => {
    visivel = i.isIntersecting
    cancelAnimationFrame(quadro)
    if (visivel) quadro = requestAnimationFrame(andar)
  })
  if (!parada) {
    olho.observe(secao)
    if (luz) {
      secao.addEventListener('pointermove', mover)
      secao.addEventListener('pointerleave', sair)
      secao.addEventListener('pointercancel', sair)
    }
  }
  return {
    escoar: () => {
      if (inicio === Infinity) inicio = performance.now()
    },
    desligar: () => {
      cancelAnimationFrame(quadro)
      tamanho.disconnect()
      olho.disconnect()
      secao.removeEventListener('pointermove', mover)
      secao.removeEventListener('pointerleave', sair)
      secao.removeEventListener('pointercancel', sair)
    },
  }
}
