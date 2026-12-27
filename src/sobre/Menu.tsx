import { useEffect, useRef, useState } from 'react'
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
 * Cabeçalho fixo: aparece em Sobre mim e acompanha a página até o fim, descendo ou subindo.
 * Na abertura, o nome fica sozinho.
 */
export function Menu() {
  const { idioma, trocar } = useIdioma()
  const { menu } = useTextos()
  const outro = idioma === 'pt' ? 'en' : 'pt'
  const raiz = useRef<HTMLElement>(null)
  const [visivel, setVisivel] = useState(false)
  const [solto, setSolto] = useState(false)
  const [atual, setAtual] = useState('')

  useEffect(() => {
    const sobre = document.getElementById('sobre')
    const menu = raiz.current
    const cena = sobre?.querySelector<HTMLElement>('.cena')
    const titulo = sobre?.querySelector('h2')
    if (!sobre || !cena || !titulo || !menu) return
    const olhar = () => {
      const y = window.scrollY
      const alto = window.innerHeight
      const comecou = y >= inicioDeSobre(sobre) - alto * 0.06
      // A cena tem 100vh: com a barra de endereço à vista, ela é mais alta do que a janela.
      const presa =
        sobre.getBoundingClientRect().bottom >= cena.offsetHeight - 40 &&
        titulo.getBoundingClientRect().top >= menu.offsetHeight
      setVisivel(comecou)
      // Contato começa por cima da seção anterior: só vale depois que a chuva dele cai.
      const contato = document.getElementById('contato')!.getBoundingClientRect()
      const chuva = -contato.top / Math.max(1, contato.height - alto)
      const noContato = semMovimento() ? contato.top < alto * 0.4 : chuva > 0.6
      // No azul liso, o cabeçalho também dispensa o fundo.
      setSolto(comecou && !presa && !(chuva > 0.9 && !semMovimento()))
      const passou = (id: string) =>
        id === 'contato'
          ? noContato
          : document.getElementById(id)!.getBoundingClientRect().top < alto * 0.4
      setAtual([...SECOES].reverse().find(passou) ?? '')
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
      ref={raiz}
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
