import { useTextos } from '../idioma'
import { Palco } from '../passagem/Palco'
import { Menu } from './Menu'
import './apresentacao.css'
import './menu.css'

/** Segunda tela, depois da chuva: um parágrafo sobre o Rafael e como falar com ele. */
export function Apresentacao() {
  const { rotulo, frase, apoio, falar, curriculo } = useTextos().inicio
  return (
    <section className="apresentacao" aria-label={rotulo}>
      <Palco id="inicio" tipo="inicio">
        <div className="campo">
          <Menu />
          <div className="sobre surge">
            <p className="frase">{frase}</p>
            <div>
              <p>{apoio}</p>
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
        </div>
      </Palco>
    </section>
  )
}
