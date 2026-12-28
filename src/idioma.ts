import { createContext, useContext } from 'react'
import { TEXTOS, type Idioma } from './textos'

export const IdiomaAtual = createContext<{ idioma: Idioma; trocar: (i: Idioma) => void }>({
  idioma: 'pt',
  trocar: () => undefined,
})

export const useIdioma = () => useContext(IdiomaAtual)
export const useTextos = () => TEXTOS[useIdioma().idioma]

const CHAVE = 'idioma'
/** O navegador pode bloquear a memória local: aí o site só não lembra da escolha. */
export function lerIdioma(): Idioma {
  try {
    return localStorage.getItem(CHAVE) === 'en' ? 'en' : 'pt'
  } catch {
    return 'pt'
  }
}
export function guardarIdioma(idioma: Idioma) {
  const { titulo, descricao } = TEXTOS[idioma]
  document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : 'en'
  document.title = titulo
  document.querySelector('meta[name="description"]')?.setAttribute('content', descricao)
  try {
    localStorage.setItem(CHAVE, idioma)
  } catch {
    // Sem memória local, vale só para esta visita.
  }
}
