import { semMovimento } from './movimento'

/** Quanto maior, mais rápido a página alcança o ponto pedido. */
const RAPIDEZ = 8
const LINHA = 40

/** A rodinha do mouse anda em degraus. Toque e touchpad já deslizam sozinhos e ficam com o navegador. */
const veioDaRodinha = (e: WheelEvent) => {
  if (e.deltaMode === WheelEvent.DOM_DELTA_LINE) return true
  const { wheelDeltaY = 0 } = e as WheelEvent & { wheelDeltaY?: number }
  return e.deltaMode === WheelEvent.DOM_DELTA_PIXEL && !!wheelDeltaY && wheelDeltaY % 120 === 0
}

/** Faz a página deslizar até parar quando a pessoa usa a rodinha. Devolve como desligar. */
export function ligarRolagemSuave() {
  if (semMovimento()) return () => undefined
  let quadro = 0
  let antes = 0
  let atual = 0
  let alvo = 0

  const parar = () => {
    cancelAnimationFrame(quadro)
    quadro = 0
  }
  const andar = (agora: number) => {
    // Pelo tempo, e não por quadro: desliza igual em telas de 60 e de 144 Hz.
    const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000))
    antes = agora
    atual += (alvo - atual) * (1 - Math.exp(-RAPIDEZ * dt))
    const chegou = Math.abs(alvo - atual) < 0.5
    window.scrollTo({ top: chegou ? alvo : atual, behavior: 'instant' })
    quadro = chegou ? 0 : requestAnimationFrame(andar)
  }
  const rodar = (e: WheelEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || !veioDaRodinha(e)) return parar()
    e.preventDefault()
    if (!quadro) {
      atual = alvo = window.scrollY
      antes = performance.now()
      quadro = requestAnimationFrame(andar)
    }
    const passo = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * LINHA : e.deltaY
    const fim = document.documentElement.scrollHeight - window.innerHeight
    alvo = Math.min(fim, Math.max(0, alvo + passo))
  }
  window.addEventListener('wheel', rodar, { passive: false })
  // Clique, tecla ou toque: a pessoa assume o controle na hora.
  const outros = ['keydown', 'pointerdown', 'touchstart'] as const
  for (const nome of outros) window.addEventListener(nome, parar, { passive: true })
  return () => {
    parar()
    window.removeEventListener('wheel', rodar)
    for (const nome of outros) window.removeEventListener(nome, parar)
  }
}

const limparEndereco = () => history.replaceState(null, '', location.pathname + location.search)

/**
 * Depois que o menu leva à seção, tira o "#projetos" do endereço. Com ele, o Firefox desceria de
 * novo até a seção ao recarregar.
 */
export function manterEnderecoLimpo() {
  window.addEventListener('hashchange', () => {
    if (location.hash) limparEndereco()
  })
}

/** Link direto: a seção só existe depois que a página é montada, e a fonte ainda muda as alturas. */
export function irParaSecaoDoEndereco() {
  const id = location.hash.slice(1)
  if (!id) return
  const ir = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  ir()
  void document.fonts?.ready.then(() => {
    ir()
    limparEndereco()
  })
}

/** Recarregar recomeça da abertura, mesmo com uma seção no endereço. O botão Voltar não muda. */
export function recomecarAoRecarregar() {
  const [entrada] = performance.getEntriesByType?.('navigation') ?? []
  if ((entrada as PerformanceNavigationTiming | undefined)?.type !== 'reload') return
  history.scrollRestoration = 'manual'
  limparEndereco()
  window.scrollTo({ top: 0, behavior: 'instant' })
  // Passada a hora em que o navegador devolveria a rolagem antiga, o Voltar funciona como sempre.
  const devolver = () => setTimeout(() => (history.scrollRestoration = 'auto'), 300)
  window.addEventListener('load', devolver, { once: true })
}
