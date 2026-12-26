import { CenaApi, CenaIa, CenaIntegracao } from './Cenas'
import './servicos.css'

const SERVICOS = [
  {
    nome: 'APIs e Back-End',
    texto: 'O pedido chega, a regra é aplicada, o dado fica guardado e a resposta volta certa.',
    usa: 'TypeScript, Node.js, Python, PostgreSQL, MySQL, SQLite',
    Cena: CenaApi,
    cor: 'azul',
  },
  {
    nome: 'Integrações',
    texto: 'Os sistemas que a empresa já usa passam a conversar, sem ninguém digitar duas vezes.',
    usa: 'APIs REST, MCP',
    Cena: CenaIntegracao,
    cor: 'claro',
  },
  {
    nome: 'Automações com IA',
    texto:
      'Fluxos e agentes assumem a tarefa repetitiva, e eu cuido para que continuem funcionando.',
    usa: 'n8n, LLMs, Agent Harness, Claude Code',
    Cena: CenaIa,
    cor: 'escuro',
  },
]

/** Cada serviço é uma cena que mostra o que ele faz, com as suas tecnologias. */
export function Servicos() {
  return (
    <section className="secao servicos" id="servicos" aria-labelledby="titulo-servicos">
      <h2 id="titulo-servicos">O que eu faço</h2>
      <ul>
        {SERVICOS.map(({ nome, texto, usa, Cena, cor }) => (
          <li key={nome}>
            <div className={`cena-servico ${cor}`}>
              <Cena />
            </div>
            <h3>{nome}</h3>
            <p>{texto}</p>
            <p className="usa">{usa}</p>
          </li>
        ))}
      </ul>
      <p className="tambem">
        <strong>Também uso:</strong> Docker, Git, GitHub, Jira, SOLID, Scrum, Kanban e Spec-Driven
        Development.
      </p>
    </section>
  )
}
