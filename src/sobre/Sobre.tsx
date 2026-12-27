import { useTextos } from '../idioma'
import { Palco } from '../passagem/Palco'
import { Menu } from './Menu'
import './menu.css'
import './sobre.css'

/** A chuva da abertura assenta em uma maré azul: o título gigante em cima, quem é o Rafael dentro dela. */
export function Sobre() {
  const { titulo, cargo, resumo, apoio, projetos, curriculo } = useTextos().sobre
  const [primeira, segunda] = titulo.split(' ')
  return (
    <Palco id="sobre" tipo="inicio">
      <section className="campo sobre-azul" aria-labelledby="titulo-sobre">
        <Menu />
        <div className="sobre surge">
          <h2 id="titulo-sobre">
            <span>{primeira}</span> <span>{segunda}</span>
          </h2>
          <div className="texto">
            <p className="cargo">{cargo}</p>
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
