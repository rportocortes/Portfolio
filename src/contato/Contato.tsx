import { Passagem } from '../passagem/Passagem'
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
    <>
      <Passagem tipo="contato" />
      <section className="secao azulada" id="contato" aria-labelledby="titulo-contato">
        <h2 id="titulo-contato">Vamos conversar?</h2>
        <p className="destaque">Tem uma vaga ou um projeto? Me conte o que precisa funcionar.</p>
        <div className="canais">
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
    </>
  )
}

export function Rodape() {
  return <footer className="rodape">© 2026 Rafael Porto</footer>
}
