import { useEffect, useRef, useState } from 'react'
import './apresentacao.css'
import { semMovimento } from '../movimento'
import { Frase } from './Frase'
import { Passagem } from '../passagem/Passagem'

const FRASE = ['Desenvolvedor Back-End.', 'APIs, integrações e automações.']
const MENU = [
  ['Projetos', '#projetos'],
  ['Serviços', '#servicos'],
  ['Sobre', '#sobre'],
  ['Contato', '#contato'],
]

/** Segunda tela: o preto do nome se desfaz em pixels azuis até o branco, onde começam o menu, a frase e os botões. */
export function Apresentacao() {
  const secao = useRef<HTMLElement>(null)
  const [ativa, setAtiva] = useState(semMovimento)

  useEffect(() => {
    if (semMovimento() || !secao.current) return
    const olho = new IntersectionObserver(
      ([i]) => {
        if (!i.isIntersecting) return
        setAtiva(true)
        olho.disconnect()
      },
      { threshold: 0.4 },
    )
    olho.observe(secao.current)
    return () => olho.disconnect()
  }, [])

  return (
    <section className={ativa ? 'apresentacao ativa' : 'apresentacao'} ref={secao}>
      <Passagem tipo="inicio" />
      <div className="campo">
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
        <Frase linhas={FRASE} ativa={ativa} />
        <div className="acoes">
          <a className="botao cheio" href="#projetos">
            Ver projetos
          </a>
          <a className="botao" href="#contato">
            Falar comigo
          </a>
        </div>
      </div>
    </section>
  )
}
