import { useEffect, useRef, useState } from 'react'
import { useTextos } from '../idioma'
import { semMovimento } from '../movimento'
import { pintarLeitura } from '../passagem/pixels'
import './servicos.css'

const LADO = 6

/** Três frases grandes. As letras se enchem de azul, quadrado por quadrado, conforme a leitura. */
export function Servicos() {
  const { titulo, itens } = useTextos().servicos
  const lista = useRef<HTMLOListElement>(null)
  const [parado] = useState(semMovimento)

  useEffect(() => {
    if (parado || !lista.current) return
    const telas = [...lista.current.querySelectorAll('canvas')]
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
        // Começa quando a frase entra na tela e termina pouco antes do meio.
        const p = (0.92 - (top + height / 2) / alto) / 0.4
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
      className={`secao servicos ${parado ? 'parado' : ''}`}
      id="servicos"
      aria-labelledby="titulo-servicos"
    >
      <h2 className="rotulo" id="titulo-servicos">
        {titulo}
      </h2>
      <ol ref={lista}>
        {itens.map(({ nome, texto }, i) => (
          <li key={i}>
            <h3>
              {nome}
              <canvas aria-hidden="true" />
            </h3>
            <p>{texto}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
