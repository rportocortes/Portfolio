import { useEffect, useRef, useState, type ReactNode } from 'react'
import { semMovimento } from '../movimento'
import { CHEGADA, CHUVA, ENTRADA } from './ordem'
import { CRISTA, pintar, pintarMare, type Tipo } from './pixels'
import './passagem.css'

/** A maré sozinha é lenta: poucos quadros por segundo bastam. */
const QUADRO_LENTO = 1000 / 20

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
  /** Já apareceu inteira uma vez: nas próximas, aparece logo. */
  const [vista, setVista] = useState(parado)

  useEffect(() => {
    const [t, c, tela] = [trilho.current, cena.current, canvas.current]
    const ctx = tela?.getContext('2d')
    if (!t || !c || !tela || !ctx) return
    const titulo = tipo === 'inicio' ? c.querySelector('h2') : null
    const texto = titulo && c.querySelector<HTMLElement>('.texto')
    if (parado && !titulo) return
    let quadro = 0
    let imagem: ImageData | null = null
    let mare: Uint32Array | undefined
    let pintado = -1
    let ultimo = 0

    const progresso = () => {
      const { top, height } = t.getBoundingClientRect()
      const curso = height - c.offsetHeight
      const { pausa, fim } = CHUVA[tipo]
      return Math.min(1, Math.max(0, (-top / curso - pausa) / (fim - pausa)))
    }
    /** A maré passa pelos pés do título. Em telas largas, sobe ao lado da segunda palavra. */
    const encher = (colunas: number, linhas: number, lado: number, segundos: number) => {
      if (!titulo) return
      const pes = titulo.getBoundingClientRect().bottom - c.getBoundingClientRect().top
      const corpo = parseFloat(getComputedStyle(titulo).fontSize)
      const emDegrau = titulo.clientHeight > corpo * 1.4 && window.innerWidth > window.innerHeight
      const nivel = (pes - corpo * 0.16) / lado
      // Em janelas baixas o texto fica ao lado da segunda palavra, e a maré sobe até cobrir o fundo dele.
      const acima = texto ? titulo.offsetTop + titulo.offsetHeight - texto.offsetTop : 0
      const aoLado = !!texto && acima > 0
      const degrau = emDegrau ? (corpo * 0.5) / lado : 0
      mare ??= new Uint32Array(colunas * linhas)
      pintarMare(mare, {
        colunas,
        linhas,
        nivel,
        subida: aoLado ? nivel - (pes - acima) / lado + CRISTA + 1 : degrau,
        patamar: aoLado ? (texto.offsetLeft + texto.offsetWidth) / c.clientWidth : undefined,
        segundos,
      })
    }
    const desenhar = (agora: number) => {
      const p = parado ? 1 : progresso()
      // Assentada, a maré continua ondulando enquanto a tela está à vista.
      const viva = !!titulo && !parado && p === 1 && t.getBoundingClientRect().bottom > 0
      if (viva && pintado === 1 && agora - ultimo < QUADRO_LENTO) {
        quadro = requestAnimationFrame(desenhar)
        return
      }
      ultimo = agora
      setPronta(p > 0.97)
      // O conteúdo chega com os últimos quadrados, no ritmo da rolagem.
      const x = Math.min(1, Math.max(0, (p - CHEGADA) / (0.97 - CHEGADA)))
      t.style.setProperty('--chegada', String(x * x * (3 - 2 * x)))
      const lado = tela.clientWidth <= 700 ? 8 : 12
      const [w, h] = [Math.ceil(tela.clientWidth / lado), Math.ceil(tela.clientHeight / lado)]
      if (!imagem || imagem.width !== w || imagem.height !== h) {
        ;[tela.width, tela.height] = [w, h]
        imagem = ctx.createImageData(w, h)
        mare = undefined
        pintado = -1
      }
      const parada = p === 0 || p === 1
      if (!parada || viva || p !== pintado) {
        const pontos = new Uint32Array(imagem.data.buffer)
        const segundos = parado ? 0 : agora / 1000
        if (p > 0) encher(w, h, lado, segundos)
        pintar(pontos, w, h, p, segundos, tipo, mare)
        ctx.putImageData(imagem, 0, 0)
        pintado = p
      }
      // No meio do caminho continua viva, mesmo com a rolagem parada.
      quadro = parada && !viva ? 0 : requestAnimationFrame(desenhar)
    }
    // A seção de trás para quando o fim dela chega ao fim da tela, e é consumida no lugar.
    const atras = tipo === 'contato' ? (t.previousElementSibling as HTMLElement | null) : null
    const prender = () => {
      if (!atras) return
      atras.style.position = 'sticky'
      atras.style.top = `${Math.min(0, tela.clientHeight - atras.offsetHeight)}px`
    }
    const tamanho = new ResizeObserver(() => redimensionar())
    if (atras) tamanho.observe(atras)
    const redimensionar = () => {
      prender()
      pintado = -1
      acordar()
    }
    const acordar = () => {
      if (!quadro) quadro = requestAnimationFrame(desenhar)
    }
    acordar()
    // A fonte e a troca de idioma mudam a altura do título, e a maré acompanha.
    if (titulo) tamanho.observe(titulo)
    if (texto) tamanho.observe(texto)
    window.addEventListener('scroll', acordar, { passive: true })
    window.addEventListener('resize', redimensionar)
    return () => {
      cancelAnimationFrame(quadro)
      tamanho.disconnect()
      window.removeEventListener('scroll', acordar)
      window.removeEventListener('resize', redimensionar)
    }
  }, [parado, tipo])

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
