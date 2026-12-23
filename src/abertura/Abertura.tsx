import { useEffect, useRef, useState } from 'react'
import './abertura.css'
import { ligarFluido } from './fluido'
import { Frase } from './Frase'

const FRASE = ['Desenvolvedor Back-End.', 'APIs, integrações e automações.']
const DICA = ['Scroll', 'Down']
const MENU = [
  ['Projetos', '#projetos'],
  ['Serviços', '#servicos'],
  ['Sobre', '#sobre'],
  ['Contato', '#contato'],
]

const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Abertura() {
  const secao = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  // Sem a luz (movimento reduzido ou sem WebGL), o nome fica aceso e parado.
  const [luz, setLuz] = useState(false)
  // A primeira tela é só o nome. Menu, frase e botões chegam com a rolagem.
  const [aberta, setAberta] = useState(semMovimento)

  useEffect(() => {
    if (semMovimento()) return
    let desligar: (() => void) | null = null
    let ativo = true

    const rolar = () => {
      const s = secao.current
      if (s) setAberta(-s.getBoundingClientRect().top > window.innerHeight * 0.35)
    }
    rolar()
    window.addEventListener('scroll', rolar, { passive: true })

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
      window.removeEventListener('scroll', rolar)
      desligar?.()
    }
  }, [])

  const classes = ['palco', luz && 'com-luz', aberta && 'aberta'].filter(Boolean).join(' ')
  return (
    <section className="abertura" ref={secao}>
      <div className={classes}>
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
        <div className="nome">
          <Frase linhas={DICA} ativa={!aberta} atraso={1100} classe="dica" idioma="en" />{' '}
          <h1 ref={titulo}>
            <span>Rafael</span> <span>Porto</span>
          </h1>
        </div>
        <div className="apresentacao">
          <Frase linhas={FRASE} ativa={aberta} />
          <div className="acoes">
            <a className="botao cheio" href="#projetos">
              Ver projetos
            </a>
            <a className="botao" href="#contato">
              Falar comigo
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
