import { useEffect, useRef } from 'react'
import { ordem, useAparecer } from '../aparecer'
import { useTextos } from '../idioma'
import { ligarMare } from '../pixels/mare'
import './contato.css'

/** Fim da página: a maré da abertura volta e cobre a noite de azul, com os canais de contato. */
export function Contato() {
  const { titulo, texto, whatsapp, email, topo } = useTextos().contato
  const canvas = useRef<HTMLCanvasElement>(null)
  const grupo = useAparecer<HTMLDivElement>()
  const canais = [
    [whatsapp, 'https://wa.me/5562994586396'],
    [email, 'mailto:rafaelporto2217@gmail.com'],
    ['LinkedIn', 'https://www.linkedin.com/in/rafael-porto-543bba397'],
    ['GitHub', 'https://github.com/rportocortes'],
  ]

  useEffect(() => {
    const faixa = canvas.current!.parentElement!
    // A água sobe conforme a seção entra na tela.
    const medir = () => {
      const { top, height } = faixa.getBoundingClientRect()
      const entrou = Math.min(1, Math.max(0, 1 - top / window.innerHeight))
      return { nivel: height * (1 - 0.55 * entrou) - 60, subida: 0, praia: height * 2 }
    }
    return ligarMare(canvas.current!, { medir }).desligar
  }, [])

  return (
    <section className="secao contato sobre-azul" id="contato" aria-labelledby="titulo-contato">
      <div className="faixa">
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="convite" ref={grupo}>
        <h2 id="titulo-contato" className="mascara">
          <span>{titulo}</span>
        </h2>
        <p className="surge" style={ordem(1)}>
          {texto}
        </p>
        <div className="canais surge" style={ordem(2)}>
          {canais.map(([nome, href], i) => (
            <a
              key={href}
              className={i === 0 ? 'botao cheio' : 'botao'}
              href={href}
              target="_blank"
              rel="noreferrer"
            >
              {nome}
            </a>
          ))}
        </div>
      </div>
      <footer>
        <span>© 2026 Rafael Porto</span>
        <a className="link marcado" href="#inicio">
          <span>{topo}</span>
        </a>
      </footer>
    </section>
  )
}
