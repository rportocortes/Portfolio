import { useIdioma, useTextos } from '../idioma'

/** Cabeçalho mínimo, só no início: o nome, dois destinos e a troca de idioma. */
export function Menu() {
  const { idioma, trocar } = useIdioma()
  const { menu, secoes } = useTextos()
  const outro = idioma === 'pt' ? 'en' : 'pt'
  return (
    <header className="menu surge">
      <span>Rafael Porto</span>
      <nav aria-label={menu.nome}>
        <a href="#projetos">{secoes.projetos}</a>
        <a href="#contato">{secoes.contato}</a>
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
