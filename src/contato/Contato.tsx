import { useTextos } from '../idioma'
import { ordem } from '../aparecer'
import { Palco } from '../passagem/Palco'
import './contato.css'

/** Fim da página: o branco vira azul em pixels, com os canais de contato no centro. */
export function Contato() {
  const { titulo, texto, whatsapp, email, topo } = useTextos().contato
  const canais = [
    [whatsapp, 'https://wa.me/5562994586396'],
    [email, 'mailto:rafaelporto2217@gmail.com'],
    ['LinkedIn', 'https://www.linkedin.com/in/rafael-porto-543bba397'],
    ['GitHub', 'https://github.com/rportocortes'],
  ]
  return (
    <Palco id="contato" tipo="contato">
      <section className="secao azulada sobre-azul" aria-labelledby="titulo-contato">
        <div className="convite">
          <h2 id="titulo-contato" className="surge" style={ordem(0)}>
            {titulo}
          </h2>
          <p className="destaque surge" style={ordem(1)}>
            {texto}
          </p>
          <div className="canais surge" style={ordem(2)}>
            {canais.map(([nome, href], i) => (
              <a
                key={href}
                className={i === 0 ? 'botao cheio' : 'botao'}
                href={href}
                target={href.startsWith('https:') ? '_blank' : undefined}
                rel="noreferrer"
              >
                {nome}
              </a>
            ))}
          </div>
        </div>
        <footer className="surge" style={ordem(3)}>
          <span>© 2026 Rafael Porto</span>
          <a href="#inicio">{topo}</a>
        </footer>
      </section>
    </Palco>
  )
}
