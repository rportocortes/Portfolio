import { useEffect, useRef, useState } from 'react'
import { useTextos } from '../idioma'
import { semMovimento } from '../movimento'
import { CHUVA } from '../passagem/ordem'
import { Palco } from '../passagem/Palco'
import { pintarLeitura } from '../passagem/pixels'
import { Menu } from './Menu'
import './menu.css'
import './sobre.css'

const LADO = 4

/** Depois da chuva, os pixels continuam: enchem de azul as frases, enquanto a tela está presa. */
export function Sobre() {
  const { titulo, frases, apoio, projetos, curriculo } = useTextos().sobre
  const campo = useRef<HTMLElement>(null)
  const [parado] = useState(semMovimento)

  useEffect(() => {
    const trilho = campo.current?.closest<HTMLElement>('.trilho')
    const cena = campo.current?.closest<HTMLElement>('.cena')
    if (parado || !campo.current || !trilho || !cena) return
    const telas = [...campo.current.querySelectorAll('canvas')]
    let id = 0
    const desenhar = () => {
      id = 0
      const { top, height } = trilho.getBoundingClientRect()
      const curso = height - cena.offsetHeight
      // Do fim da chuva até a página se soltar, com uma folga no fim para ler tudo cheio.
      const lido = (-top / curso - CHUVA.inicio.fim) / (0.94 - CHUVA.inicio.fim)
      telas.forEach((c, i) => {
        const ctx = c.getContext('2d')
        if (!ctx) return
        const [w, h] = [Math.ceil(c.clientWidth / LADO), Math.ceil(c.clientHeight / LADO)]
        if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h]
        const imagem = ctx.createImageData(w, h)
        const p = Math.min(1, Math.max(0, lido * telas.length - i))
        pintarLeitura(new Uint32Array(imagem.data.buffer), w, h, p)
        ctx.putImageData(imagem, 0, 0)
      })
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
    <Palco id="sobre" tipo="inicio">
      <section className="campo" aria-labelledby="titulo-sobre" ref={campo}>
        <Menu />
        <div className="sobre surge">
          <h2 id="titulo-sobre">{titulo}</h2>
          <div className="frases">
            {frases.map((frase, i) => (
              <p className="leitura" key={i}>
                {frase}
                <canvas aria-hidden="true" />
              </p>
            ))}
          </div>
          <p className="apoio">{apoio}</p>
          <div className="acoes">
            <a className="botao cheio" href="#projetos">
              {projetos}
            </a>
            <a className="botao" href="/Rafael-Porto-CV.pdf" download>
              {curriculo}
            </a>
          </div>
        </div>
      </section>
    </Palco>
  )
}
