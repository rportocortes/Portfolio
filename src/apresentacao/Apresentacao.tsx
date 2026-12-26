import { useTextos } from '../idioma'
import { Palco } from '../passagem/Palco'
import { Menu } from './Menu'
import './apresentacao.css'
import './menu.css'

/** Segunda tela, depois da chuva: a frase grande, quem é o Rafael e como falar com ele. */
export function Apresentacao() {
  const { rotulo, frase, resumo, falar, curriculo } = useTextos().inicio
  return (
    <section className="apresentacao" aria-label={rotulo}>
      <Palco id="inicio" tipo="inicio">
        <div className="campo">
          <Menu />
          <p className="frase surge">
            {frase.map((linha) => (
              <span key={linha}>{linha} </span>
            ))}
          </p>
          <div className="base surge">
            <p>{resumo}</p>
            <div className="acoes">
              <a className="botao cheio" href="#contato">
                {falar}
              </a>
              <a className="baixar" href="/Rafael-Porto-CV.pdf" download>
                {curriculo}
              </a>
            </div>
          </div>
        </div>
      </Palco>
    </section>
  )
}
