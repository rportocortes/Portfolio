import { useTextos } from '../idioma'
import './formacao.css'

/** Faculdade e certificados, separados da trajetória, que é só de trabalho. */
export function Formacao() {
  const t = useTextos().formacao
  const certificados = [
    ['Getting Started with Generative AI', t.ia],
    ['Startup Weekend Anápolis', t.premio],
  ]
  return (
    <section className="secao formacao" id="formacao" aria-labelledby="titulo-formacao">
      <h2 id="titulo-formacao">{t.titulo}</h2>
      <div className="faculdade">
        <p>{t.faculdade}</p>
        <h3>SENAI Fatesg</h3>
        <p>
          {t.curso}
          <br />
          {t.quando}
        </p>
      </div>
      <div className="certificados">
        <p>{t.certificados}</p>
        <ul>
          {certificados.map(([nome, detalhe]) => (
            <li key={nome}>
              <h3>{nome}</h3>
              <p>{detalhe}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
