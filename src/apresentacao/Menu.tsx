import { useEffect, useRef, useState } from 'react'
import { embaralhar } from '../abertura/embaralhar'
import { useIdioma, useTextos } from '../idioma'
import { semMovimento } from '../movimento'
import { ordem } from '../passagem/ordem'
import { TEXTOS, type Idioma } from '../textos'

const IDS = ['servicos', 'tecnologias', 'trajetoria', 'projetos', 'contato'] as const
const IDIOMAS = Object.keys(TEXTOS) as Idioma[]
const NOMES = { pt: 'Português', en: 'English' }

/** Com o mouse em cima, as letras se embaralham e voltam ao lugar. */
function Link({ href, children }: { href: string; children: string }) {
  const [mostrado, setMostrado] = useState<string | null>(null)
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const mexer = () => {
    if (semMovimento()) return
    clearInterval(timer.current)
    let passo = 0
    timer.current = window.setInterval(() => {
      passo++
      setMostrado(passo > 9 ? null : embaralhar(children, passo / 9, passo))
      if (passo > 9) clearInterval(timer.current)
    }, 38)
  }
  return (
    <a href={href} aria-label={children} onPointerEnter={mexer}>
      {mostrado ?? children}
    </a>
  )
}

const hora = (idioma: Idioma) =>
  new Intl.DateTimeFormat(idioma === 'pt' ? 'pt-BR' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date())

function Relogio() {
  const { idioma } = useIdioma()
  const [, contar] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => contar((n) => n + 1), 10_000)
    return () => clearInterval(timer)
  }, [])
  return <>{hora(idioma)}</>
}

/** Cabeçalho em colunas, só no início: quem é, de onde, para onde ir e em que idioma. */
export function Menu() {
  const { idioma, trocar } = useIdioma()
  const { menu, secoes } = useTextos()
  return (
    <header className="menu surge" style={ordem(3)}>
      <p>
        <strong>Rafael Porto</strong>
        <span>{menu.cargo}</span>
      </p>
      <p className="lugar">
        <strong>{menu.lugar}</strong>
        <span>
          <Relogio /> {menu.agora}
        </span>
      </p>
      <nav aria-label={menu.nome}>
        {IDS.map((id) => (
          <Link key={id} href={`#${id}`}>
            {secoes[id]}
          </Link>
        ))}
      </nav>
      <div className="idiomas" role="group" aria-label={menu.idioma}>
        {IDIOMAS.map((i) => (
          <button
            key={i}
            type="button"
            lang={i}
            aria-label={`${i.toUpperCase()}, ${NOMES[i]}`}
            aria-pressed={i === idioma}
            onClick={() => trocar(i)}
          >
            {i.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  )
}
