import { useEffect, useState } from 'react'
import { useIdioma, useTextos } from '../idioma'
import { semMovimento } from '../movimento'
import { CHUVA } from '../passagem/ordem'
import './menu.css'

const SECOES = ['projetos', 'experiencia', 'contato'] as const

/** Ponto da rolagem em que Sobre mim já tomou a tela. */
const inicioDeSobre = (sobre: HTMLElement) => {
  const { top, height } = sobre.getBoundingClientRect()
  const curso = semMovimento() ? 0 : height - window.innerHeight
  return top + window.scrollY + curso * CHUVA.inicio.fim
}

/**
 * Cabeçalho que acompanha a página: aparece em Sobre mim, sai da frente quando a pessoa desce
 * e volta assim que ela sobe. Na abertura, o nome fica sozinho.
 */
export function Menu() {
  const { idioma, trocar } = useIdioma()
  const { menu } = useTextos()
  const outro = idioma === 'pt' ? 'en' : 'pt'
  const [visivel, setVisivel] = useState(false)
  const [solto, setSolto] = useState(false)
  const [atual, setAtual] = useState('')

  useEffect(() => {
    const sobre = document.getElementById('sobre')
    if (!sobre) return
    let antes = window.scrollY
    let subindo = false
    const olhar = () => {
      const y = window.scrollY
      // Tremidas de poucos pixels não contam como mudança de direção.
      if (Math.abs(y - antes) > 4) {
        subindo = y < antes
        antes = y
      }
      const alto = window.innerHeight
      const comecou = y >= inicioDeSobre(sobre) - alto * 0.06
      const presa = sobre.getBoundingClientRect().bottom >= alto - 40
      setVisivel(comecou && (presa || subindo))
      setSolto(comecou && !presa)
      setAtual(
        SECOES.findLast(
          (id) => document.getElementById(id)!.getBoundingClientRect().top < alto * 0.4,
        ) ?? '',
      )
    }
    olhar()
    window.addEventListener('scroll', olhar, { passive: true })
    window.addEventListener('resize', olhar)
    return () => {
      window.removeEventListener('scroll', olhar)
      window.removeEventListener('resize', olhar)
    }
  }, [])

  /** Pelo teclado, na abertura, a página vai até Sobre mim, onde o cabeçalho mora. */
  const aoFocar = () => {
    const sobre = document.getElementById('sobre')
    if (sobre && window.scrollY < inicioDeSobre(sobre))
      window.scrollTo({ top: inicioDeSobre(sobre) + 1, behavior: 'instant' })
  }

  return (
    <header
      className={`menu ${visivel ? 'visivel' : ''} ${solto ? 'solto' : ''}`}
      onFocus={aoFocar}
    >
      <a className="marca" href="#inicio">
        Rafael Porto
      </a>
      <nav aria-label={menu.nome}>
        {SECOES.map((id) => (
          <a
            key={id}
            className={id === 'experiencia' ? 'extra' : undefined}
            href={`#${id}`}
            aria-current={id === atual ? 'true' : undefined}
          >
            {menu[id]}
          </a>
        ))}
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
