import './trajetoria.css'

const ETAPAS = [
  {
    quando: 'Mar 2026 – hoje',
    onde: 'Engrenagem Digital',
    papel: 'Assistente de Desenvolvimento de Software',
    texto:
      'Crio funcionalidades, corrijo bugs e cuido de integrações, automações e soluções de IA em aplicações SaaS.',
    atual: true,
  },
  {
    quando: 'Set 2025 – dez 2027',
    onde: 'SENAI Fatesg',
    papel: 'Análise e Desenvolvimento de Sistemas',
    texto: 'Curso superior de tecnologia, em andamento.',
    atual: true,
  },
  {
    quando: 'Dez 2024 – jun 2025',
    onde: 'Distral Sorvetes',
    papel: 'Auxiliar de Produção e Logística',
  },
]

/** Linha do tempo em pixels: o quadrado cheio marca o que está em andamento. */
export function Trajetoria() {
  return (
    <section className="secao trajetoria" id="trajetoria" aria-labelledby="titulo-trajetoria">
      <h2 id="titulo-trajetoria">Trajetória</h2>
      <ol>
        {ETAPAS.map(({ quando, onde, papel, texto, atual }) => (
          <li key={onde} className={atual ? 'atual' : ''}>
            <span className="quando">{quando}</span>
            <h3>{onde}</h3>
            <strong>{papel}</strong>
            {texto && <p>{texto}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
