import { useEffect, useRef, useState } from 'react'
import { semMovimento } from '../movimento'
import { PASSAGENS, pintar, type Tipo } from './chuva'
import './passagem.css'

const INTERVALO = 50

/** Troca de cor de fundo em pixels que escorrem como chuva. Parada, com movimento reduzido, fica a imagem de fundo. */
export function Passagem({ tipo }: { tipo: Tipo }) {
  const { linhas } = PASSAGENS[tipo]
  const caixa = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [viva, setViva] = useState(false)

  useEffect(() => {
    const [c, tela] = [caixa.current, canvas.current]
    if (semMovimento() || !c || !tela) return
    let ctx: CanvasRenderingContext2D | null = null
    let quadro = 0
    let antes = 0

    const medir = () => {
      const colunas = Math.ceil(c.clientWidth / (c.clientHeight / linhas))
      if (tela.width !== colunas) tela.width = colunas
    }
    const desenhar = (agora: number) => {
      quadro = requestAnimationFrame(desenhar)
      if (!ctx || agora - antes < INTERVALO) return
      antes = agora
      medir()
      pintar(ctx, agora / 1000, tipo)
    }
    // Só trabalha enquanto a passagem está na tela.
    const olho = new IntersectionObserver(([i]) => {
      cancelAnimationFrame(quadro)
      if (!i.isIntersecting) return
      ctx ??= tela.getContext('2d')
      if (!ctx) return
      setViva(true)
      quadro = requestAnimationFrame(desenhar)
    })
    olho.observe(c)
    return () => {
      olho.disconnect()
      cancelAnimationFrame(quadro)
    }
  }, [tipo, linhas])

  return (
    <div className={`passagem ${tipo} ${viva ? 'viva' : ''}`} ref={caixa} aria-hidden="true">
      <canvas ref={canvas} height={linhas} />
    </div>
  )
}
