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
    let fluido: ReturnType<typeof ligarFluido> = null
    let ativo = true

    const rolar = () => {
      const [s, h] = [secao.current, titulo.current]
      if (!s || !h) return
      const palco = h.parentElement!
      const curso = s.offsetHeight - palco.offsetHeight
      const p = curso > 0 ? Math.min(1, Math.max(0, -s.getBoundingClientRect().top / curso)) : 1
      const ateOMeio = (palco.offsetHeight - h.offsetHeight) / 2 - h.offsetTop
      const suave = p * p * (3 - 2 * p)
      h.style.transform = `translateY(${ateOMeio * (1 - suave)}px)`
      setAberta(p > 0.55)
      fluido?.redesenhar()
    }
    rolar()
    window.addEventListener('scroll', rolar, { passive: true })
    window.addEventListener('resize', rolar)

    // As letras da luz são desenhadas com a fonte da página, então ela precisa ter chegado.
    const fonte = document.fonts?.load('500 100px "Inter Tight Variable"', 'Rafael Porto')
    void Promise.resolve(fonte)
      .catch(() => undefined)
      .then(() => {
        if (!ativo || !canvas.current || !titulo.current) return
        rolar()
        fluido = ligarFluido(canvas.current, titulo.current, () => setLuz(false))
        setLuz(fluido !== null)
      })
    return () => {
      ativo = false
      window.removeEventListener('scroll', rolar)
      window.removeEventListener('resize', rolar)
      fluido?.desligar()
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
        <h1 ref={titulo}>
          <span>Rafael</span> <span>Porto</span>
        </h1>
      </div>
    </section>
  )
}
