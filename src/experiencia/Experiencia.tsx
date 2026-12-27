import { ordem, useAparecer } from '../aparecer'
import { useTextos } from '../idioma'
import './experiencia.css'

/** Trabalho e estudo em uma linha do tempo só. O quadrado cheio marca o que está em andamento. */
export function Experiencia() {
  const t = useTextos().experiencia
  const grupo = useAparecer<HTMLOListElement>()
  return (
    <section className="secao experiencia" id="experiencia" aria-labelledby="titulo-experiencia">
      <h2 id="titulo-experiencia">{t.titulo}</h2>
      <ol ref={grupo}>
        <li className="principal surge">
          <span className="quando">{t.atual.quando}</span>
          <h3>Engrenagem Digital</h3>
          <strong>{t.atual.papel}</strong>
          <dl>
            {t.atual.feitos.map(([nome, texto]) => (
              <div key={nome}>
                <dt>{nome}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </li>
        <li className="surge" style={ordem(1)}>
          <span className="quando">{t.curso.quando}</span>
          <h3>SENAI Fatesg</h3>
          <strong>{t.curso.papel}</strong>
        </li>
        <li className="surge" style={ordem(2)}>
          <span className="quando">{t.rotuloCertificados}</span>
          <dl className="certificados">
            {t.certificados.map(([nome, texto]) => (
              <div key={nome}>
                <dt>{nome}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </li>
        <li className="antes surge" style={ordem(3)}>
          <span className="quando">{t.antes}</span>
          <p>{t.anterior}</p>
        </li>
      </ol>
    </section>
  )
}
