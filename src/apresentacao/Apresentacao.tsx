import { ordem } from '../passagem/ordem'
import { Palco } from '../passagem/Palco'
import { Menu } from './Menu'
import { Retrato } from './Retrato'
import './apresentacao.css'
import './menu.css'

const FRASE = ['Desenvolvo o que', 'faz o sistema', 'funcionar por trás.']
const FATOS = [
  ['Hoje', 'Engrenagem Digital'],
  ['Formação', 'ADS no SENAI Fatesg, até 2027'],
  ['Prêmio', '1º lugar no Startup Weekend Anápolis'],
]

/** Segunda tela, depois da chuva: quem é o Rafael, o que faz e onde trabalha, com o retrato. */
export function Apresentacao() {
  return (
    <section className="apresentacao" aria-label="Sobre mim">
      <Palco id="inicio" tipo="inicio">
        <Menu />
        <div className="campo">
          <div className="sobre">
            <p className="frase">
              {FRASE.map((linha, i) => (
                <span className="linha surge" key={linha} style={ordem(i * 0.7)}>
                  {linha}{' '}
                </span>
              ))}
            </p>
            <p className="resumo surge" style={ordem(2.4)}>
              Sou Rafael Porto, desenvolvedor Back-End em Anápolis, Goiás. Na Engrenagem Digital,
              crio APIs, integro sistemas e cuido de automações com IA em aplicações SaaS.
            </p>
            <div className="acoes surge" style={ordem(3)}>
              <a className="botao cheio" href="#contato">
                Falar comigo
              </a>
              <a className="botao" href="/Rafael-Porto-CV.pdf" download>
                Baixar currículo
              </a>
            </div>
          </div>
          <Retrato />
          <dl className="fatos surge" style={ordem(3.6)}>
            {FATOS.map(([nome, valor]) => (
              <div key={nome}>
                <dt>{nome}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Palco>
    </section>
  )
}
