import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { semMovimento } from '../movimento'
import { Arte } from './Arte'

const PASSO = 620

type Props = {
  legenda: string
  caminhos: { nome: string; passos: { nome: string; detalhe: string }[] }[]
  arte: string[]
  /** Desenho que aparece quando o caminho chega ao fim. */
  arteNoFim?: string[]
  cor: string
  /** O desenho anda junto com o caminho, como o carro na estrada. */
  anda?: boolean
}

/** Painel de um projeto: um caminho real, que se acende passo a passo quando entra na tela. */
export function Fluxo({ legenda, caminhos, arte, arteNoFim, cor, anda }: Props) {
  const [escolha, setEscolha] = useState(0)
  const [parado] = useState(semMovimento)
  const { passos } = caminhos[escolha]
  const [aceso, setAceso] = useState(parado ? passos.length : 0)
  const [naTela, setNaTela] = useState(false)
  const painel = useRef<HTMLElement>(null)

  useEffect(() => {
    const olho = new IntersectionObserver(([i]) => setNaTela(i.isIntersecting), { threshold: 0.35 })
    olho.observe(painel.current!)
    return () => olho.disconnect()
  }, [])

  useEffect(() => {
    if (parado || !naTela || aceso >= passos.length) return
    const espera = setTimeout(() => setAceso(aceso + 1), PASSO)
    return () => clearTimeout(espera)
  }, [parado, naTela, aceso, passos.length])

  const recomecar = () => {
    if (!parado) setAceso(0)
  }
  const chegou = aceso >= passos.length
  const estilo = {
    '--passos': passos.length,
    '--feito': Math.max(0, aceso - 1) / (passos.length - 1),
  } as CSSProperties

  return (
    <figure
      ref={painel}
      className={`fluxo ${cor} ${anda ? 'anda' : ''}`}
      style={estilo}
      // Com o mouse, o caminho terminado roda de novo.
      onPointerEnter={(e) => e.pointerType === 'mouse' && chegou && recomecar()}
    >
      <figcaption>{legenda}</figcaption>
      {caminhos.length > 1 && (
        <div className="opcoes">
          {caminhos.map(({ nome }, i) => (
            <button
              key={nome}
              type="button"
              aria-pressed={i === escolha}
              onClick={() => {
                setEscolha(i)
                // Quem escolheu está olhando, mesmo com o painel só em parte na tela.
                setNaTela(true)
                recomecar()
              }}
            >
              {nome}
            </button>
          ))}
        </div>
      )}
      <div className="arte">
        <Arte desenho={chegou && arteNoFim ? arteNoFim : arte} />
      </div>
      <ol>
        {passos.map(({ nome, detalhe }, i) => (
          <li key={i} className={i < aceso ? 'aceso' : ''}>
            <strong>{nome}</strong>
            <span>{detalhe}</span>
          </li>
        ))}
      </ol>
    </figure>
  )
}
