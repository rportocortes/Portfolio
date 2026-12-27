import { useEffect, useRef, useState } from 'react'
import { useTextos } from '../idioma'
import { semMovimento } from '../movimento'
import { pintarLeitura } from '../passagem/pixels'
import './servicos.css'

const LADO = 4

/** Três serviços lado a lado. As letras dos títulos se enchem de azul, quadrado por quadrado, conforme a leitura. */
export function Servicos() {
  const { titulo, itens } = useTextos().servicos
  const secao = useRef<HTMLElement>(null)
  const [parado] = useState(semMovimento)

  useEffect(() => {
    if (parado || !secao.current) return
    const telas = [...secao.current.querySelectorAll('canvas')]
    let id = 0
    const desenhar = () => {
      id = 0
      const alto = window.innerHeight
      for (const c of telas) {
        const { left, top, bottom, width, height } = c.getBoundingClientRect()
        const ctx = c.getContext('2d')
        if (!ctx || bottom < 0 || top > alto) continue
        const [w, h] = [Math.ceil(width / LADO), Math.ceil(height / LADO)]
        if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h]
        // Começa quando o título entra na tela. Lado a lado, um enche depois do outro.
        const vez = (0.22 * left) / window.innerWidth
        const p = (0.92 - vez - (top + height / 2) / alto) / 0.26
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
      ref={secao}
    >
      <h2 id="titulo-servicos">
        {titulo}
        <canvas aria-hidden="true" />
      </h2>
      <ul>
        {itens.map(({ nome, texto }, i) => (
          <li key={i}>
            <h3>
              {nome}
              <canvas aria-hidden="true" />
            </h3>
            <p>{texto}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
