import { useEffect, useRef, useState } from 'react'
import { semMovimento } from '../movimento'
import { LINHAS, pintar } from './chuva'

const INTERVALO = 50

/** Do preto ao branco em pixels que escorrem como chuva. Parada, com movimento reduzido, fica a imagem de fundo. */
export function Passagem() {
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
      const colunas = Math.ceil(c.clientWidth / (c.clientHeight / LINHAS))
      if (tela.width !== colunas) tela.width = colunas
    }
    const desenhar = (agora: number) => {
      quadro = requestAnimationFrame(desenhar)
      if (!ctx || agora - antes < INTERVALO) return
      antes = agora
      medir()
      pintar(ctx, agora / 1000)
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
  }, [])

  return (
    <div className={viva ? 'passagem viva' : 'passagem'} ref={caixa} aria-hidden="true">
      <canvas ref={canvas} height={LINHAS} />
    </div>
  )
}
