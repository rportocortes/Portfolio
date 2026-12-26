import { useEffect, useRef } from 'react'
import { semMovimento } from '../movimento'
import { Arte } from './Arte'

type Props = {
  artes: { arte: string[]; cor: string }[]
  /** Projeto sob o mouse, ou -1. */
  ativo: number
  ver: string
}

/**
 * Imagem que persegue o mouse, com os mesmos valores do site de Dennis Snellenberg:
 * a cada 1/120 s a imagem anda 1/12 do caminho, o círculo 1/7 e a palavra "Ver" 1/6.
 */
export function Previa({ artes, ativo, ver }: Props) {
  const quadro = useRef<HTMLDivElement>(null)
  const selo = useRef<HTMLDivElement>(null)
  const aberta = ativo >= 0
  const palavra = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const partes = [
      { el: quadro.current!, passo: 1 / 12, x: 0, y: 0 },
      { el: selo.current!, passo: 1 / 7, x: 0, y: 0 },
      { el: palavra.current!, passo: 1 / 6, x: 0, y: 0 },
    ]
    const alvo = { x: 0, y: 0 }
    let id = 0
    let antes = 0
    const andar = (agora: number) => {
      // O mesmo ritmo em telas de 60 e de 144 quadros por segundo.
      const quadros = antes ? (agora - antes) / (1000 / 120) : 1
      antes = agora
      let longe = false
      for (const p of partes) {
        const f = semMovimento() ? 1 : 1 - (1 - p.passo) ** quadros
        p.x += (alvo.x - p.x) * f
        p.y += (alvo.y - p.y) * f
        p.el.style.translate = `${p.x}px ${p.y}px`
        longe ||= Math.hypot(alvo.x - p.x, alvo.y - p.y) > 0.2
      }
      id = longe ? requestAnimationFrame(andar) : 0
      if (!longe) antes = 0
    }
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      alvo.x = e.clientX
      alvo.y = e.clientY
      if (!id) id = requestAnimationFrame(andar)
    }
    window.addEventListener('pointermove', mover, { passive: true })
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('pointermove', mover)
    }
  }, [])

  // Ao fechar, continua mostrando o último projeto enquanto encolhe.
  const fita = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ativo >= 0) fita.current!.style.translate = `0 ${-100 * ativo}%`
  }, [ativo])

  return (
    <div className={`previa ${aberta ? 'aberta' : ''}`} aria-hidden="true">
      <div className="segue" ref={quadro}>
        <div className="janela">
          <div className="fita" ref={fita}>
            {artes.map(({ arte, cor }) => (
              <div key={cor} className={`arte ${cor}`}>
                <Arte desenho={arte} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="segue" ref={selo}>
        <span className="selo" />
      </div>
      <div className="segue" ref={palavra}>
        <span className="palavra">{ver}</span>
      </div>
    </div>
  )
}
