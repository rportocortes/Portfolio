import './trajetoria.css'

const ETAPAS = [
  {
    quando: 'Mar 2026 – hoje',
    onde: 'Engrenagem Digital',
    papel: 'Assistente de Desenvolvimento de Software',
    texto: 'Aplicações SaaS, APIs, integrações entre sistemas, automações e soluções de IA.',
  },
  {
    quando: 'Set 2025 – dez 2027',
    onde: 'SENAI Fatesg',
    papel: 'Análise e Desenvolvimento de Sistemas',
    texto: 'Curso superior de tecnologia, em andamento.',
  },
  {
    quando: 'Dez 2024 – jun 2025',
    onde: 'Distral Sorvetes',
    papel: 'Auxiliar de Produção e Logística',
  },
]

export function Trajetoria() {
  return (
    <section className="secao trajetoria" id="trajetoria" aria-labelledby="titulo-trajetoria">
      <h2 id="titulo-trajetoria">Trajetória</h2>
      <ol>
        {ETAPAS.map(({ quando, onde, papel, texto }) => (
          <li key={onde}>
            <span className="quando">{quando}</span>
            <h3>{onde}</h3>
            <div>
              <strong>{papel}</strong>
              {texto && <p>{texto}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
