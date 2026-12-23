import { useEffect, useRef, useState } from 'react'
import './abertura.css'
import { ligarFluido } from './fluido'
import { Frase } from './Frase'

const FRASE = ['Desenvolvedor Back-End.', 'APIs, integrações e automações.']
const MENU = [
  ['Projetos', '#projetos'],
  ['Serviços', '#servicos'],
  ['Sobre', '#sobre'],
  ['Contato', '#contato'],
]

export function Abertura() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  // Sem a luz (movimento reduzido ou sem WebGL), o nome fica aceso e parado.
  const [luz, setLuz] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let desligar: (() => void) | null = null
    let ativo = true
    // As letras da luz são desenhadas com a fonte da página, então ela precisa ter chegado.
    const fonte = document.fonts?.load('500 100px "Inter Tight Variable"', 'Rafael Porto')
    void Promise.resolve(fonte)
      .catch(() => undefined)
      .then(() => {
        if (!ativo || !canvas.current || !titulo.current) return
        desligar = ligarFluido(canvas.current, titulo.current, () => setLuz(false))
        setLuz(desligar !== null)
      })
    return () => {
      ativo = false
      desligar?.()
    }
  }, [])

  return (
    <section className={luz ? 'abertura com-luz' : 'abertura'}>
      <canvas ref={canvas} aria-hidden="true" />
      <header>
        <span>Rafael Porto</span>
        <nav aria-label="Principal">
          {MENU.map(([nome, href]) => (
            <a key={href} href={href}>
              {nome}
            </a>
          ))}
        </nav>
      </header>
      <div className="apresentacao">
        <Frase linhas={FRASE} />
        <div className="acoes">
          <a className="botao cheio" href="#projetos">
            Ver projetos
          </a>
          <a className="botao" href="#contato">
            Falar comigo
          </a>
        </div>
      </div>
      <h1 ref={titulo}>
        <span>Rafael</span> <span>Porto</span>
      </h1>
    </section>
  )
}
