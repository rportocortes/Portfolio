import { Arte } from './Arte'
import { CARRO, LISTA } from './desenhos'
import './projetos.css'

const PROJETOS = [
  {
    nome: 'AutoCare',
    texto:
      'Manutenção preventiva de veículos. MVP feito em 72 horas, com o 1º lugar no Startup Weekend Anápolis.',
    link: 'Ver post no LinkedIn',
    href: 'https://www.linkedin.com/feed/update/urn:li:activity:7457610548852035584/',
    arte: CARRO,
    cor: 'azul',
  },
  {
    nome: 'Gerenciador de Tarefas',
    texto:
      'Aplicação de linha de comando em Node.js para criar, listar, atualizar e excluir tarefas.',
    link: 'Ver no GitHub',
    href: 'https://github.com/rportocortes/gerenciador-de-tarefas',
    arte: LISTA,
    cor: 'claro',
  },
]

/** Primeira seção de conteúdo, no mesmo branco da apresentação. */
export function Projetos() {
  return (
    <section className="secao projetos" id="projetos" aria-labelledby="titulo-projetos">
      <h2 id="titulo-projetos">Projetos</h2>
      <div className="cartoes">
        {PROJETOS.map(({ nome, texto, link, href, arte, cor }) => (
          <article key={nome}>
            <div className={`arte ${cor}`}>
              <Arte desenho={arte} />
            </div>
            <h3>{nome}</h3>
            <p>{texto}</p>
            <a href={href} target="_blank" rel="noreferrer">
              {link}
            </a>
          </article>
        ))}
      </div>
    </section>
  )
}
