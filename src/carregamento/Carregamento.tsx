import { useEffect, useRef, useState } from 'react'
import './carregamento.css'
import { porcentagem } from './porcentagem'

type Props = {
  /** A página já pode ser mostrada. */
  pronta: boolean
  /** A cortina começou a subir. */
  aoAbrir: () => void
}

/** Tela "Carregando %", que sobe como uma cortina e revela a abertura. */
export function Carregamento({ pronta, aoAbrir }: Props) {
  const [valor, setValor] = useState(0)
  const [fim, setFim] = useState(false)
  const tempo = useRef(0)
  const subindo = valor === 100

  useEffect(() => {
    if (subindo) return
    let quadro = 0
    let antes = performance.now()
    const contar = (agora: number) => {
      // Se o navegador engasgar, a contagem continua de onde estava em vez de saltar.
      tempo.current += Math.min(40, Math.max(0, agora - antes))
      antes = agora
      setValor(porcentagem(tempo.current, pronta))
      quadro = requestAnimationFrame(contar)
    }
    quadro = requestAnimationFrame(contar)
    return () => cancelAnimationFrame(quadro)
  }, [pronta, subindo])

  useEffect(() => {
    if (!subindo) return
    // O nome começa a se desenhar quando a cortina já descobriu parte da tela.
    const abrir = setTimeout(aoAbrir, 450)
    const sair = setTimeout(() => setFim(true), 1200)
    return () => {
      clearTimeout(abrir)
      clearTimeout(sair)
    }
  }, [subindo, aoAbrir])

  if (fim) return null
  return (
    <div className={subindo ? 'carregamento subindo' : 'carregamento'}>
      <p
        role="progressbar"
        aria-label="Carregando"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={valor}
      >
        Carregando <span>{valor}%</span>
      </p>
    </div>
  )
}
