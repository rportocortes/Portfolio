import { useTextos } from '../idioma'
import { ordem } from '../passagem/ordem'
import { Palco } from '../passagem/Palco'
import { Maquina } from './Maquina'
import { Menu } from './Menu'
import './apresentacao.css'
import './menu.css'

/** Segunda tela, depois da chuva: o que o Rafael faz, e o back-end funcionando ao lado. */
export function Apresentacao() {
  const { rotulo, frase, resumo, falar, curriculo } = useTextos().inicio
  return (
    <section className="apresentacao" aria-label={rotulo}>
      <Palco id="inicio" tipo="inicio">
        <div className="campo">
          <Menu />
          <div className="sobre">
            <p className="frase">
              {frase.map((linha, i) => (
                <span className="linha surge" key={linha} style={ordem(i * 0.6)}>
                  {linha}{' '}
                </span>
              ))}
            </p>
            <p className="resumo surge" style={ordem(1.8)}>
              {resumo}
            </p>
            <div className="acoes surge" style={ordem(2.3)}>
              <a className="botao cheio" href="#contato">
                {falar}
              </a>
              <a className="botao" href="/Rafael-Porto-CV.pdf" download>
                {curriculo}
              </a>
            </div>
          </div>
          <div className="surge" style={ordem(1.2)}>
            <Maquina />
          </div>
        </div>
      </Palco>
    </section>
  )
}
