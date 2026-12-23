import { useEffect, useState } from 'react'
import { embaralhar } from './embaralhar'

const DURACAO = 400
const TROCA = 45

/** Frase que se embaralha até se formar. O leitor de tela recebe só o texto final. */
export function Frase({ linhas }: { linhas: string[] }) {
  const [visiveis, setVisiveis] = useState(linhas)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const inicio = performance.now()
    const timer = setInterval(() => {
      const tempo = performance.now() - inicio
      const progresso = Math.min(1, tempo / DURACAO)
      setVisiveis(linhas.map((l) => embaralhar(l, progresso, Math.floor(tempo / TROCA))))
      if (progresso === 1) clearInterval(timer)
    }, TROCA)
    return () => clearInterval(timer)
  }, [linhas])

  return (
    <p className="frase">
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
