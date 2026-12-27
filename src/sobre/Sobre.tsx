import { useEffect, useRef, useState } from 'react'
import { useAparecer } from '../aparecer'
import { useTextos } from '../idioma'
import { semMovimento } from '../movimento'
import { pintarLeitura } from '../pixels/pixels'
import './sobre.css'

const LADO = 4

/** Quem é o Rafael, em duas frases grandes que se enchem de azul conforme a leitura. */
export function Sobre() {
  const { titulo, frases, apoio } = useTextos().sobre
  const secao = useRef<HTMLElement>(null)
  const grupo = useAparecer<HTMLDivElement>()
  const [parado] = useState(semMovimento)

  useEffect(() => {
    if (parado || !secao.current) return
    const telas = [...secao.current.querySelectorAll('canvas')]
    let id = 0
    const desenhar = () => {
      id = 0
      const alto = window.innerHeight
      for (const c of telas) {
        const { top, bottom, width, height } = c.getBoundingClientRect()
        const ctx = c.getContext('2d')
        if (!ctx || bottom < 0 || top > alto) continue
        const [w, h] = [Math.ceil(width / LADO), Math.ceil(height / LADO)]
        if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h]
        const p = (0.86 - (top + height / 2) / alto) / 0.42
        const imagem = ctx.createImageData(w, h)
        const pontos = new Uint32Array(imagem.data.buffer)
        pintarLeitura(pontos, w, h, Math.min(1, Math.max(0, p)))
        ctx.putImageData(imagem, 0, 0)
      }
    }
    const pedir = () => {
      if (!id) id = requestAnimationFrame(desenhar)
    }
    pedir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [parado])

  return (
    <section
      className={`secao sobre ${parado ? 'parado' : ''}`}
      id="sobre"
      aria-labelledby="titulo-sobre"
      ref={secao}
    >
      <h2 id="titulo-sobre">{titulo}</h2>
      <div ref={grupo}>
        {frases.map((frase, i) => (
          <p className="leitura" key={i}>
            {frase}
            <canvas aria-hidden="true" />
          </p>
        ))}
        <p className="apoio surge">{apoio}</p>
      </div>
    </section>
  )
}
