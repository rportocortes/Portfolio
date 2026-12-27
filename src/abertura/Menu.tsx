import { ordem } from '../aparecer'
import { useIdioma, useTextos } from '../idioma'

/** Cabeçalho da abertura: três destinos e a troca de idioma. O nome já está logo embaixo, enorme. */
export function Menu() {
  const { idioma, trocar } = useIdioma()
  const { menu } = useTextos()
  const outro = idioma === 'pt' ? 'en' : 'pt'
  return (
    <header className="menu surge" style={ordem(3)}>
      <nav aria-label={menu.nome}>
        <a className="link" href="#projetos">
          <span>{menu.projetos}</span>
        </a>
        <a className="link" href="#experiencia">
          <span>{menu.experiencia}</span>
        </a>
        <a className="link" href="#contato">
          <span>{menu.contato}</span>
        </a>
      </nav>
      <button
        type="button"
        lang={outro}
        aria-label={outro === 'en' ? 'EN, English' : 'PT, Português'}
        onClick={() => trocar(outro)}
      >
        {outro.toUpperCase()}
      </button>
    </header>
  )
}
