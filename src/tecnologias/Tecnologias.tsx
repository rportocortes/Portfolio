import { ordem, useAparecer } from '../aparecer'
import { useTextos } from '../idioma'
import './tecnologias.css'

const PRINCIPAIS = ['TypeScript', 'Node.js', 'Python', 'PostgreSQL']

/** As quatro principais em letras grandes, e as outras por tipo, em texto corrido. */
export function Tecnologias() {
  const { titulo, principais, grupos, apis, agentes } = useTextos().tecnologias
  const lista = useAparecer<HTMLUListElement>()
  const listas = [
    ['JavaScript', apis],
    ['MySQL', 'SQLite'],
    ['LLMs', agentes, 'Agent Harness', 'MCP', 'Claude Code'],
    ['n8n', 'Docker', 'Git', 'GitHub', 'Jira'],
    ['SOLID', 'Scrum', 'Kanban', 'Spec-Driven Development'],
  ]
  return (
    <section className="secao tecnologias" id="tecnologias" aria-labelledby="titulo-tecnologias">
      <h2 id="titulo-tecnologias">{titulo}</h2>
      <ul className="principais" ref={lista}>
        {PRINCIPAIS.map((nome, i) => (
          <li key={nome}>
            <span className="mascara" style={ordem(i)}>
              <span>{nome}</span>
            </span>
            <span className="tipo surge" style={ordem(i + 1)}>
              {principais[i]}
            </span>
          </li>
        ))}
      </ul>
      <dl>
        {grupos.map((grupo, i) => (
          <div key={grupo}>
            <dt>{grupo}</dt>
            {listas[i].map((nome) => (
              <dd key={nome}>{nome}</dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  )
}
