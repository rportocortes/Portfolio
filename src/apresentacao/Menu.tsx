import { useEffect, useState } from 'react'
import { CHUVA, ordem } from '../passagem/ordem'

const ITENS = [
  ['Serviços', 'servicos'],
  ['Trajetória', 'trajetoria'],
  ['Projetos', 'projetos'],
  ['Contato', 'contato'],
]

/** Acompanha a página toda, marca a seção atual e troca de cor no azul do contato. */
export function Menu() {
  const [atual, setAtual] = useState('')
  const [estado, setEstado] = useState('')

  useEffect(() => {
    let quadro = 0
    const topo = (id: string) =>
      document.getElementById(id)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY
    const ver = () => {
      quadro = 0
      const meio = window.innerHeight * 0.45
      const contato = document.getElementById('contato')
      const curso = (contato?.offsetHeight ?? 0) - window.innerHeight
      const p = -topo('contato') / Math.max(1, curso * CHUVA)
      // Sem movimento não há chuva: basta o azul chegar ao menu.
      const parado = contato?.classList.contains('parado')
      // O trilho do contato começa por cima de Projetos: só vale depois da chuva.
      const chegou = (id: string) => (id === 'contato' && !parado ? p >= 0.97 : topo(id) <= meio)
      setAtual(ITENS.filter(([, id]) => chegou(id)).at(-1)?.[1] ?? '')
      const antes = topo('inicio') > 8
      if (antes || (!parado && p > 0 && p < 0.97)) setEstado('fora')
      else setEstado((parado ? topo('contato') < 34 : p >= 0.97) ? 'no-azul' : '')
    }
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(ver)
    }
    pedir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(quadro)
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
    }
  }, [])

  return (
    <header className={`menu surge ${estado}`} style={ordem(4)}>
      <span>
        Rafael Porto <span className="papel">Desenvolvedor Back-End</span>
      </span>
      <nav aria-label="Principal">
        {ITENS.map(([nome, id]) => (
          <a key={id} href={`#${id}`} aria-current={atual === id ? 'true' : undefined}>
            {nome}
          </a>
        ))}
      </nav>
    </header>
  )
}
