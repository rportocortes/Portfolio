import { useEffect, useRef } from 'react'
import { semMovimento } from '../movimento'
import { pintarBorda, type TipoBorda } from './pixels'

const LADO = 12
const LINHAS = 16
/** Intervalo entre quadros: poucos por segundo bastam para um movimento lento. */
const INTERVALO = 1000 / 12

/** Passagem entre duas seções: os quadrados ondulam devagar, só enquanto estão na tela. */
export function Borda({ tipo }: { tipo: TipoBorda }) {
  const tela = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = tela.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    let id = 0
    let ultimo = -INTERVALO
    const pintar = (agora: number) => {
      const colunas = Math.ceil(c.clientWidth / LADO)
      if (c.width !== colunas) c.width = colunas
      const imagem = ctx.createImageData(colunas, LINHAS)
      pintarBorda(new Uint32Array(imagem.data.buffer), colunas, LINHAS, agora / 1000, tipo)
      ctx.putImageData(imagem, 0, 0)
    }
    const andar = (agora: number) => {
      if (agora - ultimo >= INTERVALO) {
        ultimo = agora
        pintar(agora)
      }
      id = requestAnimationFrame(andar)
    }
    const redimensionar = () => pintar(performance.now())
    redimensionar()
    window.addEventListener('resize', redimensionar)
    const olho =
      semMovimento() || !('IntersectionObserver' in window)
        ? null
        : new IntersectionObserver(([v]) => {
            cancelAnimationFrame(id)
            if (v.isIntersecting) id = requestAnimationFrame(andar)
          })
    olho?.observe(c)
    return () => {
      cancelAnimationFrame(id)
      olho?.disconnect()
      window.removeEventListener('resize', redimensionar)
    }
  }, [tipo])

  return <canvas className={`borda ${tipo}`} ref={tela} height={LINHAS} aria-hidden="true" />
}
