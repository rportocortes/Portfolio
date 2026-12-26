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

/** Parte de "Sobre mim": linhas compactas, sem repetir o título grande. */
export function Trajetoria() {
  return (
    <div className="trajetoria">
      <h3 className="rotulo">Trajetória</h3>
      <ol>
        {ETAPAS.map(({ quando, onde, papel, texto }) => (
          <li key={onde}>
            <span className="quando">{quando}</span>
            <h4>{onde}</h4>
            <div>
              <strong>{papel}</strong>
              {texto && <p>{texto}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
