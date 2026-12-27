import { useIdioma, useTextos } from '../idioma'

/** Cabeçalho mínimo, só em Sobre mim: o nome, os destinos e a troca de idioma. */
export function Menu() {
  const { idioma, trocar } = useIdioma()
  const { menu } = useTextos()
  const outro = idioma === 'pt' ? 'en' : 'pt'
  return (
    <header className="menu surge">
      <span>Rafael Porto</span>
      <nav aria-label={menu.nome}>
        <a href="#projetos">{menu.projetos}</a>
        <a className="extra" href="#experiencia">
          {menu.experiencia}
        </a>
        <a href="#contato">{menu.contato}</a>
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
