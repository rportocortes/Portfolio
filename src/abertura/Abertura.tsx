import { useEffect, useRef, useState } from 'react'
import './abertura.css'
import { Dica } from './Dica'
import { ligarFluido } from './fluido'
import { semMovimento } from '../movimento'
import { Frase } from './Frase'

const FRASE = ['Desenvolvedor Back-End.', 'APIs, integrações e automações.']
const MENU = [
  ['Projetos', '#projetos'],
  ['Serviços', '#servicos'],
  ['Sobre', '#sobre'],
  ['Contato', '#contato'],
]

type Props = {
  /** A tela de carregamento já saiu da frente: a entrada pode começar. */
  revelada: boolean
  aoFicarPronta: () => void
}

export function Abertura({ revelada, aoFicarPronta }: Props) {
  const secao = useRef<HTMLElement>(null)
  const fluido = useRef<ReturnType<typeof ligarFluido>>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  // Sem a luz (movimento reduzido ou sem WebGL), o nome fica aceso e parado.
  const [luz, setLuz] = useState(false)
  // A primeira tela é só o nome. Menu, frase e botões chegam com a rolagem.
  const [aberta, setAberta] = useState(semMovimento)

  useEffect(() => {
    if (semMovimento()) return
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
        fluido.current = ligarFluido(canvas.current, titulo.current, () => setLuz(false))
        setLuz(fluido.current !== null)
        aoFicarPronta()
      })
    return () => {
      ativo = false
      window.removeEventListener('scroll', rolar)
      fluido.current?.desligar()
      fluido.current = null
    }
  }, [aoFicarPronta])

  useEffect(() => {
    if (revelada) fluido.current?.entrar()
  }, [revelada, luz])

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
          <Dica ativa={revelada && !aberta} />{' '}
          <h1 ref={titulo}>
            <span>Rafael</span>{' '}
            <span>
              Po<span className="folga">r</span>to
            </span>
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
