import { useEffect, useRef, useState } from 'react'
import './abertura.css'
import { Dica } from './Dica'
import { ligarFluido } from './fluido'
import { semMovimento } from '../movimento'

type Props = {
  /** A tela de carregamento já saiu da frente: a entrada pode começar. */
  revelada: boolean
  aoFicarPronta: () => void
}

export function Abertura({ revelada, aoFicarPronta }: Props) {
  const fluido = useRef<ReturnType<typeof ligarFluido>>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  // Sem a luz (movimento reduzido ou sem WebGL), o nome fica aceso e parado.
  const [luz, setLuz] = useState(false)
  // A primeira tela é só o nome e a dica, que para quando a pessoa começa a rolar.
  const [rolou, setRolou] = useState(false)

  useEffect(() => {
    if (semMovimento()) return
    let ativo = true

    const rolar = () => setRolou(window.scrollY > window.innerHeight * 0.1)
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

  const classes = ['palco', luz && 'com-luz', rolou && 'rolou'].filter(Boolean).join(' ')
  return (
    <section className="abertura">
      <div className={classes}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="nome">
          <Dica ativa={revelada && !rolou} />{' '}
          <h1 ref={titulo}>
            <span>Rafael</span>{' '}
            <span>
              Po<span className="folga">r</span>to
            </span>
          </h1>
        </div>
      </div>
    </section>
  )
}
