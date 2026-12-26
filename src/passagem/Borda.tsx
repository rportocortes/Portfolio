import { useEffect, useRef } from 'react'
import { semMovimento } from '../movimento'
import { pintarBorda, type TipoBorda } from './pixels'

const LADO = 12
const LINHAS = 16

/** Passagem entre duas seções: as colunas de pixels crescem conforme a página rola. */
export function Borda({ tipo }: { tipo: TipoBorda }) {
  const tela = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = tela.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const parado = semMovimento()
    let id = 0
    const desenhar = () => {
      id = 0
      const { top, height } = c.getBoundingClientRect()
      const s = parado ? 0.5 : 1 - (top + height) / (window.innerHeight + height)
      if (s < -0.1 || s > 1.1) return
      const colunas = Math.ceil(c.clientWidth / LADO)
      if (c.width !== colunas) c.width = colunas
      const imagem = ctx.createImageData(colunas, LINHAS)
      const pontos = new Uint32Array(imagem.data.buffer)
      pintarBorda(pontos, colunas, LINHAS, Math.min(1, Math.max(0, s)), tipo)
      ctx.putImageData(imagem, 0, 0)
    }
    const pedir = () => {
      if (!id) id = requestAnimationFrame(desenhar)
    }
    pedir()
    if (!parado) window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [tipo])

  return <canvas className={`borda ${tipo}`} ref={tela} height={LINHAS} aria-hidden="true" />
}
