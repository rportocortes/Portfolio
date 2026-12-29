import { ordem, useAparecer } from '../aparecer'
import { useTextos } from '../idioma'
import { CARRO, LISTA, LISTA_FEITA, ROBO, ROBO_PISCA } from './desenhos'
import { Fluxo } from './Fluxo'
import './projetos.css'

const PROJETOS = [
  {
    href: 'https://www.linkedin.com/feed/update/urn:li:activity:7457610548852035584/',
    painel: { arte: CARRO, cor: 'azul', anda: true },
  },
  {
    href: 'https://github.com/ivygabriell/IvyAIDevelopment',
    painel: { arte: ROBO, arteNoFim: ROBO_PISCA, cor: 'escuro' },
  },
  {
    href: 'https://github.com/rportocortes/gerenciador-de-tarefas',
    painel: { arte: LISTA, arteNoFim: LISTA_FEITA, cor: 'claro' },
  },
]

/** Cada projeto diz o que é e o que o Rafael fez, e mostra um caminho real no painel. */
export function Projetos() {
  const { titulo, itens } = useTextos().projetos
  const grupo = useAparecer<HTMLHeadingElement>()
  return (
    <section className="secao projetos" id="projetos" aria-labelledby="titulo-projetos">
      <h2 id="titulo-projetos" className="mascara" ref={grupo}>
        <span>{titulo}</span>
      </h2>
      {itens.map((_, i) => (
        <Projeto key={PROJETOS[i].href} i={i} />
      ))}
    </section>
  )
}

function Projeto({ i }: { i: number }) {
  const { problema, parte, itens } = useTextos().projetos
  const p = itens[i]
  const { href, painel } = PROJETOS[i]
  const grupo = useAparecer<HTMLElement>()
  return (
    <article ref={grupo}>
      <div className="ficha">
        <header>
          <h3 className="mascara">
            <span>{p.nome}</span>
          </h3>
          <p className="surge" style={ordem(1)}>
            {p.resumo}
          </p>
        </header>
        <dl className="surge" style={ordem(2)}>
          <div>
            <dt>{problema}</dt>
            <dd>{p.problema}</dd>
          </div>
          <div>
            <dt>{parte}</dt>
            <dd>{p.parte}</dd>
          </div>
          <div>
            <dt>{p.extra[0]}</dt>
            <dd>{p.extra[1]}</dd>
          </div>
        </dl>
        <a
          className="link marcado surge"
          style={ordem(3)}
          href={href}
          target="_blank"
          rel="noreferrer"
        >
          <span>{p.link}</span>
        </a>
      </div>
      <Fluxo legenda={p.legenda} caminhos={p.caminhos} {...painel} />
    </article>
  )
}
