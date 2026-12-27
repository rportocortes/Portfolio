import { useTextos } from '../idioma'
import { Palco } from '../passagem/Palco'
import { Menu } from './Menu'
import './apresentacao.css'
import './menu.css'

/** Segunda tela, depois da chuva: quem é o Rafael, em letra grande, e como falar com ele. */
export function Apresentacao() {
  const { rotulo, frase, falar, curriculo } = useTextos().inicio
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
          <div className="acoes surge">
            <a className="botao cheio" href="#contato">
              {falar}
            </a>
            <a className="baixar" href="/Rafael-Porto-CV.pdf" download>
              {curriculo}
            </a>
          </div>
        </div>
      </Palco>
    </section>
  )
}
