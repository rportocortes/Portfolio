import { useEffect, useRef, useState, type ReactNode } from 'react'
import { semMovimento } from '../movimento'
import { segurarEm } from '../rolagem'
import { CHUVA, ENTRADA } from './ordem'
import { pintar, type Tipo } from './pixels'
import './passagem.css'

type Props = {
  id?: string
  tipo: Tipo
  /** Os elementos com a classe `surge` aparecem devagar, na ordem de `--ordem`, depois da chuva. */
  children: ReactNode
}

/** Tela presa: a rolagem troca a cor quadrado por quadrado e o conteúdo aparece no mesmo lugar. */
export function Palco({ id, tipo, children }: Props) {
  const trilho = useRef<HTMLDivElement>(null)
  const cena = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [parado] = useState(semMovimento)
  const [pronta, setPronta] = useState(parado)
  /** Já apareceu inteira uma vez: nas próximas, não faz ninguém esperar. */
  const [vista, setVista] = useState(parado)

  useEffect(() => {
    const [t, c, tela] = [trilho.current, cena.current, canvas.current]
    const ctx = tela?.getContext('2d')
    if (parado || !t || !c || !tela || !ctx) return
    let quadro = 0
    let imagem: ImageData | null = null
    let pintado = -1

    const progresso = () => {
      const { top, height } = t.getBoundingClientRect()
      const curso = height - c.offsetHeight
      const { pausa, fim } = CHUVA[tipo]
      return Math.min(1, Math.max(0, (-top / curso - pausa) / (fim - pausa)))
    }
    const desenhar = (agora: number) => {
      const p = progresso()
      setPronta(p > 0.97)
      const lado = tela.clientWidth <= 700 ? 8 : 12
      const [w, h] = [Math.ceil(tela.clientWidth / lado), Math.ceil(tela.clientHeight / lado)]
      if (!imagem || imagem.width !== w || imagem.height !== h) {
        ;[tela.width, tela.height] = [w, h]
        imagem = ctx.createImageData(w, h)
        pintado = -1
      }
      const parada = p === 0 || p === 1
      if (!parada || p !== pintado) {
        const pontos = new Uint32Array(imagem.data.buffer)
        pintar(pontos, w, h, p, agora / 1000, tipo)
        ctx.putImageData(imagem, 0, 0)
        pintado = p
      }
      // No meio do caminho continua viva, mesmo com a rolagem parada.
      quadro = parada ? 0 : requestAnimationFrame(desenhar)
    }
    // A seção de trás para quando o fim dela chega ao fim da tela, e é consumida no lugar.
    const atras = tipo === 'contato' ? (t.previousElementSibling as HTMLElement | null) : null
    const prender = () => {
      if (!atras) return
      atras.style.position = 'sticky'
      atras.style.top = `${Math.min(0, tela.clientHeight - atras.offsetHeight)}px`
    }
    const tamanho = new ResizeObserver(prender)
    if (atras) tamanho.observe(atras)
    const redimensionar = () => {
      prender()
      acordar()
    }
    const acordar = () => {
      if (!quadro) quadro = requestAnimationFrame(desenhar)
    }
    acordar()
    window.addEventListener('scroll', acordar, { passive: true })
    window.addEventListener('resize', redimensionar)
    return () => {
      cancelAnimationFrame(quadro)
      tamanho.disconnect()
      window.removeEventListener('scroll', acordar)
      window.removeEventListener('resize', redimensionar)
    }
  }, [parado, tipo])

  // Na primeira vez, a página espera a segunda tela aparecer antes de seguir.
  useEffect(() => {
    const [t, c] = [trilho.current, cena.current]
    if (tipo !== 'inicio' || vista || !t || !c) return
    let antes = window.scrollY
    const segurar = () => {
      const fim = t.getBoundingClientRect().bottom + window.scrollY - c.offsetHeight
      const y = window.scrollY
      // Um salto longo é escolha da pessoa: link, tecla End ou busca na página.
      if (y - antes > window.innerHeight * 1.5) return setVista(true)
      segurarEm(fim)
      if (y > fim + 1) window.scrollTo({ top: fim, behavior: 'instant' })
      antes = Math.min(y, fim)
    }
    segurar()
    window.addEventListener('scroll', segurar)
    window.addEventListener('resize', segurar)
    return () => {
      segurarEm(null)
      window.removeEventListener('scroll', segurar)
      window.removeEventListener('resize', segurar)
    }
  }, [tipo, vista])
  useEffect(() => {
    if (!pronta || vista) return
    const espera = setTimeout(() => setVista(true), ENTRADA)
    return () => clearTimeout(espera)
  }, [pronta, vista])

  /** Pelo teclado, o foco chega ao conteúdo antes da rolagem: leva a página até ele. */
  const aoFocar = () => {
    const t = trilho.current
    if (pronta || !t || !cena.current) return
    const fim = t.getBoundingClientRect().bottom + window.scrollY - cena.current.offsetHeight
    window.scrollTo({ top: fim, behavior: 'instant' })
  }

  return (
    <div
      id={id}
      className={`trilho ${tipo} ${pronta ? 'pronta' : ''} ${vista ? 'vista' : ''} ${parado ? 'parado' : ''}`}
      ref={trilho}
    >
      <div className="cena" onFocus={aoFocar} ref={cena}>
        <canvas ref={canvas} aria-hidden="true" />
        {children}
      </div>
    </div>
  )
}
