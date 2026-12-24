import { ordem } from '../passagem/ordem'
import { Palco } from '../passagem/Palco'
import './contato.css'

const CANAIS = [
  ['Chamar no WhatsApp', 'https://wa.me/5562994586396'],
  ['E-mail', 'mailto:rafaelporto2217@gmail.com'],
  ['LinkedIn', 'https://www.linkedin.com/in/rafael-porto-543bba397'],
  ['GitHub', 'https://github.com/rportocortes'],
]

/** Fim da página: o branco vira azul em pixels, com os canais de contato. */
export function Contato() {
  return (
    <Palco id="contato" tipo="contato">
      <section className="secao azulada" aria-labelledby="titulo-contato">
        <h2 id="titulo-contato" className="surge" style={ordem(0)}>
          Vamos conversar?
        </h2>
        <p className="destaque surge" style={ordem(1)}>
          Tem uma vaga ou um projeto? Me conte o que precisa funcionar.
        </p>
        <div className="canais surge" style={ordem(2)}>
          {CANAIS.map(([nome, href], i) => (
            <a
              key={nome}
              className={i === 0 ? 'botao cheio' : 'botao'}
              href={href}
              target="_blank"
              rel="noreferrer"
            >
              {nome}
            </a>
          ))}
        </div>
      </section>
    </Palco>
  )
}

export function Rodape() {
  return <footer className="rodape">© 2026 Rafael Porto</footer>
}
