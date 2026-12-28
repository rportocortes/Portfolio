import { useRef } from 'react'
import { useTextos } from '../idioma'
import { Palco } from '../passagem/Palco'
import './sobre.css'
import { useLetras } from './useLetras'

/**
 * A chuva da abertura assenta em uma maré azul: o título gigante em cima, quem é o Rafael dentro dela.
 * Com a tela presa, as letras se enchem de quadrados antes de a página seguir.
 */
export function Sobre() {
  const { titulo, cargo, resumo, apoio, projetos, curriculo } = useTextos().sobre
  const raiz = useRef<HTMLElement>(null)
  useLetras(raiz)
  const [primeira, segunda] = titulo.split(' ')
  return (
    <Palco id="sobre" tipo="inicio">
      <section className="campo sobre-azul" aria-labelledby="titulo-sobre" ref={raiz}>
        <div className="sobre surge">
          <h2 id="titulo-sobre">
            <span className="letras">
              {primeira}
              <canvas aria-hidden="true" />
            </span>{' '}
            <span className="letras">
              {segunda}
              <canvas aria-hidden="true" />
            </span>
          </h2>
          <div className="texto">
            <p className="cargo letras">
              {cargo}
              <canvas aria-hidden="true" />
            </p>
            <div className="resumo">
              <p>{resumo}</p>
              <p>{apoio}</p>
            </div>
            <div className="acoes">
              <a className="botao cheio" href="#projetos">
                {projetos}
              </a>
              <a className="botao" href="/Rafael-Porto-CV.pdf" download>
                {curriculo}
              </a>
            </div>
          </div>
        </div>
      </section>
    </Palco>
  )
}
