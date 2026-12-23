import { useEffect, useState } from 'react'
import { letraNoCiclo } from './ciclo'
import { embaralhar } from './embaralhar'

const PALAVRAS = ['Scroll', 'Down']
const ESPERA = 1100
const TROCA = 45

/** "Scroll Down" que aparece, some aos poucos e volta, enquanto a pessoa não rola. */
export function Dica({ ativa }: { ativa: boolean }) {
  const [tempo, setTempo] = useState(-1)

  useEffect(() => {
    if (!ativa) return
    const inicio = performance.now() + ESPERA
    const timer = setInterval(() => setTempo(performance.now() - inicio), TROCA)
    return () => clearInterval(timer)
  }, [ativa])

  return (
    <p className="dica" lang="en">
      <span className="so-leitor">{PALAVRAS.join(' ')}</span>
      <span aria-hidden="true">
        {PALAVRAS.map((palavra) => {
          const trocada = embaralhar(palavra, 0, Math.floor(Math.max(0, tempo) / (TROCA * 2)))
          return (
            <span className="linha" key={palavra}>
              {[...palavra].map((letra, i) => {
                const { opacidade, embaralhada } = letraNoCiclo(tempo, i)
                return (
                  <span key={i} style={{ opacity: opacidade }}>
                    {embaralhada ? trocada[i] : letra}
                  </span>
                )
              })}
            </span>
          )
        })}
      </span>
    </p>
  )
}
