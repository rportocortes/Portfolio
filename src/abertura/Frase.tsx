import { useEffect, useState } from 'react'
import { embaralhar } from './embaralhar'

const DURACAO = 400
const TROCA = 45

/** Frase que se embaralha até se formar. O leitor de tela recebe só o texto final. */
export function Frase({
  linhas,
  ativa,
  atraso = 0,
  classe = 'frase',
  idioma,
}: {
  linhas: string[]
  ativa: boolean
  atraso?: number
  classe?: string
  idioma?: string
}) {
  const [visiveis, setVisiveis] = useState(linhas)

  useEffect(() => {
    if (!ativa) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const inicio = performance.now() + atraso
    const timer = setInterval(() => {
      const tempo = performance.now() - inicio
      const progresso = Math.min(1, Math.max(0, tempo / DURACAO))
      setVisiveis(
        linhas.map((l) => embaralhar(l, progresso, Math.floor(Math.max(0, tempo) / TROCA))),
      )
      if (progresso === 1) clearInterval(timer)
    }, TROCA)
    return () => clearInterval(timer)
  }, [linhas, ativa, atraso])

  return (
    <p className={classe} lang={idioma}>
      <span className="so-leitor">{linhas.join(' ')}</span>
      <span aria-hidden="true">
        {visiveis.map((linha, i) => (
          <span className="linha" key={i}>
            {linha}
          </span>
        ))}
      </span>
    </p>
  )
}
