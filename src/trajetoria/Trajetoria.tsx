import { useTextos } from '../idioma'
import './trajetoria.css'

const LUGARES = [
  { onde: 'Engrenagem Digital', atual: true },
  { onde: 'SENAI Fatesg', atual: true },
  { onde: 'Distral Sorvetes', atual: false },
]

/** Linha do tempo em pixels: o quadrado cheio marca o que está em andamento. */
export function Trajetoria() {
  const { secoes, trajetoria } = useTextos()
  return (
    <section className="secao trajetoria" id="trajetoria" aria-labelledby="titulo-trajetoria">
      <h2 id="titulo-trajetoria">{secoes.trajetoria}</h2>
      <ol>
        {LUGARES.map(({ onde, atual }, i) => {
          const { quando, papel, texto } = trajetoria[i]
          return (
            <li key={onde} className={atual ? 'atual' : ''}>
              <span className="quando">{quando}</span>
              <h3>{onde}</h3>
              <strong>{papel}</strong>
              {texto && <p>{texto}</p>}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
