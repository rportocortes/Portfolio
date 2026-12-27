import { Fragment, useEffect, useRef } from 'react'
import { ordem } from '../aparecer'
import { useTextos } from '../idioma'
import { ligarMare } from '../pixels/mare'
import './abertura.css'
import { Menu } from './Menu'

type Props = {
  /** A tela de carregamento terminou: o azul escoa e o texto entra. */
  revelada: boolean
  aoFicarPronta: () => void
}

/** Primeira tela inteira: o nome sobre a maré de pixels, e quem é o Rafael dentro do azul. */
export function Abertura({ revelada, aoFicarPronta }: Props) {
  const { rotulo, cargo, resumo, projetos, curriculo } = useTextos().inicio
  const canvas = useRef<HTMLCanvasElement>(null)
  const luz = useRef<HTMLCanvasElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const mare = useRef<ReturnType<typeof ligarMare>>(null)

  useEffect(() => {
    let ativo = true
    const secao = canvas.current!.parentElement!
    const medir = (rolagem: number) => {
      const s = secao.getBoundingClientRect()
      const h1 = titulo.current!
      const base = h1.getBoundingClientRect().bottom - s.top
      const corpo = parseFloat(getComputedStyle(h1).fontSize)
      const emDegrau = s.width > 900 && s.width > window.innerHeight && window.innerHeight > 480
      return {
        // Os pés das letras ficam dentro da água.
        nivel: base - corpo * 0.16 - rolagem * corpo * 0.5,
        // Em telas largas, a maré ocupa o espaço ao lado de "Porto".
        subida: emDegrau ? corpo * 0.5 : 0,
        praia: s.height - 96 - rolagem * 40,
      }
    }
    mare.current = ligarMare(canvas.current!, { medir, luz: luz.current!, cheia: true })
    // A página só se mostra com a fonte dela, para o nome não trocar de forma na frente da pessoa.
    const fonte = document.fonts?.load('500 100px "Geist Variable"', 'Rafael Porto')
    void Promise.resolve(fonte)
      .catch(() => undefined)
      .then(() => ativo && aoFicarPronta())
    return () => {
      ativo = false
      mare.current?.desligar()
    }
  }, [aoFicarPronta])

  useEffect(() => {
    if (revelada) mare.current?.escoar()
  }, [revelada])

  return (
    <section
      className="abertura sobre-azul"
      id="inicio"
      aria-label={rotulo}
      data-visto={revelada ? '' : undefined}
    >
      <canvas className="mare" ref={canvas} aria-hidden="true" />
      <div className="tela">
        <Menu />
        <h1 ref={titulo}>
          <span className="mascara" style={ordem(1)}>
            <span>Rafael</span>
          </span>{' '}
          <span className="mascara" style={ordem(2)}>
            <span>Porto</span>
          </span>
        </h1>
        <div className="texto">
          <p className="cargo mascara" style={ordem(4)}>
            <span>
              {/* Cada palavra inteira: sem isso, "Back-End" quebrava no hífen. */}
              {cargo.split(' ').map((palavra, i) => (
                <Fragment key={i}>
                  {i > 0 && ' '}
                  <span>{palavra}</span>
                </Fragment>
              ))}
            </span>
          </p>
          <p className="resumo surge" style={ordem(5)}>
            {resumo}
          </p>
          <div className="acoes surge" style={ordem(6)}>
            <a className="botao cheio" href="#projetos">
              {projetos}
            </a>
            <a className="botao" href="/Rafael-Porto-CV.pdf" download>
              {curriculo}
            </a>
          </div>
        </div>
      </div>
      <canvas className="luz" ref={luz} aria-hidden="true" />
    </section>
  )
}
