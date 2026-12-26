import './servicos.css'

const SERVICOS = [
  {
    nome: 'APIs e Back-End',
    texto: 'APIs e regras de negócio para sistemas web, com os dados bem guardados no banco.',
    usa: 'TypeScript, Node.js, Python, PostgreSQL, MySQL, SQLite',
  },
  {
    nome: 'Integrações',
    texto:
      'Conexão entre os sistemas que a empresa já usa, para os dados circularem sem digitação repetida.',
    usa: 'APIs REST, MCP',
  },
  {
    nome: 'Automações com IA',
    texto:
      'Criação, manutenção e correção de fluxos e agentes de IA, para tirar tarefas repetitivas da rotina.',
    usa: 'n8n, LLMs, arquitetura de agentes, Agent Harness, Claude Code',
  },
]

/** O título fica parado à esquerda enquanto os serviços passam, cada um com as suas tecnologias. */
export function Servicos() {
  return (
    <section className="secao servicos" id="servicos" aria-labelledby="titulo-servicos">
      <h2 id="titulo-servicos">O que eu faço</h2>
      <div>
        <ul>
          {SERVICOS.map(({ nome, texto, usa }) => (
            <li key={nome}>
              <h3>{nome}</h3>
              <p>{texto}</p>
              <p className="usa">{usa}</p>
            </li>
          ))}
        </ul>
        <h3 className="rotulo">Também no dia a dia</h3>
        <p className="usa">
          Docker, Git, GitHub, Jira, SOLID, Scrum, Kanban, Spec-Driven Development
        </p>
      </div>
    </section>
  )
}
