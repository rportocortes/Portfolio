import { useEffect, useRef } from 'react'
import { semMovimento } from '../movimento'
import { Arte } from './Arte'

type Props = {
  artes: { nome: string; arte: string[]; cor: string }[]
  /** Projeto sob o mouse, ou -1. */
  ativo: number
}

/** Imagem do projeto que segue o mouse com atraso. O selo "Ver" é mais rápido que a imagem. */
export function Previa({ artes, ativo }: Props) {
  const quadro = useRef<HTMLDivElement>(null)
  const selo = useRef<HTMLDivElement>(null)
  const aberta = ativo >= 0
  const estavaAberta = useRef(false)

  useEffect(() => {
    const partes = [
      { el: quadro.current!, passo: 0.1, x: 0, y: 0 },
      { el: selo.current!, passo: 0.2, x: 0, y: 0 },
    ]
    const alvo = { x: 0, y: 0 }
    let id = 0
    let antes = 0
    const andar = (agora: number) => {
      // O mesmo ritmo em telas de 60 e de 144 quadros por segundo.
      const quadros = antes ? (agora - antes) / 16.7 : 1
      antes = agora
      let longe = false
      for (const p of partes) {
        const f = semMovimento() || !estavaAberta.current ? 1 : 1 - (1 - p.passo) ** quadros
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

  // Fechada, acompanha o mouse sem atraso: abre sempre onde ele está.
  useEffect(() => {
    estavaAberta.current = aberta
  }, [aberta])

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
            {artes.map(({ nome, arte, cor }) => (
              <div key={nome} className={`arte ${cor}`}>
                <Arte desenho={arte} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="segue" ref={selo}>
        <span className="selo">Ver</span>
      </div>
    </div>
  )
}
