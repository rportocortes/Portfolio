import { useTextos } from '../idioma'
import './tecnologias.css'

/** Só as tecnologias, separadas por tipo, como no currículo. */
export function Tecnologias() {
  const { titulo, grupos, agentes } = useTextos().tecnologias
  const listas = [
    ['TypeScript', 'JavaScript', 'Node.js', 'Python', 'APIs REST'],
    ['PostgreSQL', 'MySQL', 'SQLite'],
    ['LLMs', agentes, 'Agent Harness', 'MCP', 'Claude Code'],
    ['n8n', 'Docker', 'Git', 'GitHub', 'Jira'],
    ['SOLID', 'Scrum', 'Kanban', 'Spec-Driven Development'],
  ]
  return (
    <section className="secao tecnologias" id="tecnologias" aria-labelledby="titulo-tecnologias">
      <h2 id="titulo-tecnologias">{titulo}</h2>
      <dl>
        {grupos.map((grupo, i) => (
          <div key={grupo}>
            <dt>{grupo}</dt>
            <dd>
              <ul>
                {listas[i].map((nome) => (
                  <li key={nome}>{nome}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
