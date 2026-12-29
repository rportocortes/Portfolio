import { useAparecer } from '../aparecer'
import { useTextos } from '../idioma'
import './experiencia.css'

/** Só trabalho com software: o quadrado cheio marca o que está em andamento. */
export function Experiencia() {
  const { titulo, atual } = useTextos().experiencia
  const grupo = useAparecer<HTMLOListElement>()
  return (
    <section className="secao experiencia" id="experiencia" aria-labelledby="titulo-experiencia">
      <h2 id="titulo-experiencia">{titulo}</h2>
      <ol ref={grupo}>
        <li className="atual surge">
          <span className="quando">{atual.quando}</span>
          <h3>Engrenagem Digital</h3>
          <strong>{atual.papel}</strong>
          <dl>
            {atual.feitos.map(([nome, texto]) => (
              <div key={nome}>
                <dt>{nome}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </li>
      </ol>
    </section>
  )
}
