import './tecnologias.css'

const GRUPOS = [
  ['Back-End', 'TypeScript, Node.js, Python, APIs REST'],
  ['Bancos de dados', 'PostgreSQL, MySQL, SQLite'],
  ['Ferramentas', 'Docker, Git, GitHub, n8n, Jira'],
  ['IA', 'LLMs, arquitetura de agentes, Agent Harness, MCP, Claude Code, Spec-Driven Development'],
  ['Práticas', 'SOLID, Scrum, Kanban'],
]

export function Tecnologias() {
  return (
    <section className="secao tecnologias" id="tecnologias" aria-labelledby="titulo-tecnologias">
      <h2 id="titulo-tecnologias">Tecnologias</h2>
      <dl>
        {GRUPOS.map(([grupo, itens]) => (
          <div key={grupo}>
            <dt>{grupo}</dt>
            <dd>{itens}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
