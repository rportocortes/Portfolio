import './apresentacao.css'
import { Frase } from './Frase'
import { Palco } from '../passagem/Palco'

const FRASE = ['Desenvolvedor Back-End.', 'APIs, integrações e automações.']
const MENU = [
  ['Projetos', '#projetos'],
  ['Serviços', '#servicos'],
  ['Sobre', '#sobre'],
  ['Contato', '#contato'],
]

/** Segunda tela: o preto do nome se desfaz em pixels azuis até o branco, onde começam o menu, a frase e os botões. */
export function Apresentacao() {
  return (
    <section className="apresentacao">
      <Palco tipo="inicio">
        {(pronta) => (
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
            <Frase linhas={FRASE} ativa={pronta} />
            <div className="acoes">
              <a className="botao cheio" href="#projetos">
                Ver projetos
              </a>
              <a className="botao" href="#contato">
                Falar comigo
              </a>
            </div>
          </div>
        )}
      </Palco>
    </section>
  )
}
