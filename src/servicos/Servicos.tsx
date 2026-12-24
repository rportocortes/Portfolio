import './servicos.css'

const SERVICOS = [
  [
    'APIs e Back-End',
    'APIs REST e regras de negócio em TypeScript, Node.js e Python, com PostgreSQL, MySQL ou SQLite.',
  ],
  [
    'Integrações',
    'Conexão entre os sistemas que a empresa já usa, para os dados circularem sem digitação repetida.',
  ],
  [
    'Automações com IA',
    'Criação, manutenção e correção de fluxos em n8n e agentes de IA, para tirar tarefas repetitivas da rotina.',
  ],
]

export function Servicos() {
  return (
    <section className="secao servicos" id="servicos" aria-labelledby="titulo-servicos">
      <h2 id="titulo-servicos">O que eu faço</h2>
      <ul>
        {SERVICOS.map(([nome, texto]) => (
          <li key={nome}>
            <h3>{nome}</h3>
            <p>{texto}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
