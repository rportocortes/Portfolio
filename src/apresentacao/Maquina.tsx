import { useEffect, useRef, useState } from 'react'
import { useTextos } from '../idioma'
import { semMovimento } from '../movimento'
import { Blocos, type Bloco } from '../servicos/Cenas'

const [L, A] = [40, 40]
const [AZUL, MEDIO] = ['#1f5fc8', '#3b80e8']

const moldura = (x: number, y: number, l: number, a: number): Bloco[] => [
  [x, y, l, 1],
  [x, y + a - 1, l, 1],
  [x, y + 1, 1, a - 2],
  [x + l - 1, y + 1, 1, a - 2],
]
/** Peças de cada estação: tela, API, banco e IA, na ordem em que o pedido passa. */
const NOS: { cheio: Bloco[]; furo: Bloco[] }[] = [
  {
    cheio: [...moldura(3, 6, 12, 9), [4, 7, 10, 1], [5, 9, 6, 1], [5, 11, 4, 1], [10, 12, 3, 1]],
    furo: [
      [4, 6, 1, 1],
      [6, 6, 1, 1],
    ],
  },
  {
    cheio: [
      [25, 6, 12, 3],
      [25, 10, 12, 3],
      [25, 14, 12, 3],
    ],
    furo: [
      [27, 7, 4, 1],
      [27, 11, 4, 1],
      [27, 15, 4, 1],
      [35, 7, 1, 1],
      [35, 11, 1, 1],
      [35, 15, 1, 1],
    ],
  },
  {
    cheio: [
      [27, 24, 8, 1],
      [26, 25, 10, 2],
      [26, 28, 10, 2],
      [26, 31, 10, 2],
      [27, 33, 8, 1],
    ],
    furo: [
      [28, 29, 2, 1],
      [28, 32, 2, 1],
    ],
  },
  {
    cheio: [
      [8, 22, 2, 2],
      [4, 24, 10, 9],
      [3, 27, 1, 3],
      [14, 27, 1, 3],
    ],
    furo: [
      [6, 26, 2, 2],
      [10, 26, 2, 2],
      [7, 30, 4, 1],
    ],
  },
]
const reta = (de: [number, number], para: [number, number]) => {
  const n = Math.max(Math.abs(para[0] - de[0]), Math.abs(para[1] - de[1]))
  return Array.from({ length: n + 1 }, (_, i): [number, number] => [
    de[0] + Math.sign(para[0] - de[0]) * i,
    de[1] + Math.sign(para[1] - de[1]) * i,
  ])
}
/** Caminhos entre uma estação e a próxima. O último traz a resposta de volta. */
const CAMINHOS = [
  reta([16, 10], [23, 10]),
  reta([31, 18], [31, 22]),
  reta([24, 29], [16, 29]),
  reta([9, 20], [9, 16]),
]
const TRACO = CAMINHOS.flat()
  .filter((_, i) => i % 2 === 0)
  .map(([x, y]): Bloco => [x, y, 1, 1])
const ANDAR = 70
const PARAR = 1100
const ROTULOS = [
  [7.5, 6],
  [62.5, 6],
  [65, 87],
  [7.5, 87],
]

/** O back-end por dentro: um pedido percorre o sistema, e quem visita pode mandar outro. */
export function Maquina() {
  const { descricao, nos, passos, botao } = useTextos().maquina
  const [estacao, setEstacao] = useState(0)
  const pacote = useRef<SVGRectElement>(null)
  const caixa = useRef<HTMLDivElement>(null)
  const mandar = useRef<() => void>(() => undefined)

  useEffect(() => {
    const [c, p] = [caixa.current, pacote.current]
    if (!c || !p) return
    let timer = 0
    let onde = 0
    let visivel = false
    const parado = semMovimento()

    const seguir = (i: number) => {
      const celula = CAMINHOS[onde][i]
      if (!celula) {
        p.style.opacity = '0'
        onde = (onde + 1) % NOS.length
        setEstacao(onde)
        timer = window.setTimeout(() => seguir(0), PARAR)
        return
      }
      p.style.opacity = '1'
      p.setAttribute('x', `${celula[0] - 0.5}`)
      p.setAttribute('y', `${celula[1] - 0.5}`)
      timer = window.setTimeout(() => seguir(i + 1), ANDAR)
    }
    mandar.current = () => {
      clearTimeout(timer)
      onde = parado ? (onde + 1) % NOS.length : 0
      setEstacao(onde)
      if (!parado) seguir(0)
    }
    if (parado || !('IntersectionObserver' in window)) return
    // Fora da tela, não gasta nada.
    const olho = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visivel) return
      visivel = e.isIntersecting
      clearTimeout(timer)
      if (visivel) timer = window.setTimeout(() => seguir(0), PARAR)
    })
    olho.observe(c)
    return () => {
      clearTimeout(timer)
      olho.disconnect()
    }
  }, [])

  return (
    <div className="maquina" ref={caixa}>
      <div className="desenho" role="img" aria-label={descricao}>
        <svg viewBox={`0 0 ${L} ${A}`} shapeRendering="crispEdges" aria-hidden="true">
          <Blocos de={TRACO} cor={MEDIO} />
          {NOS.map(({ cheio, furo }, i) => (
            <g key={i}>
              <Blocos de={cheio} cor={i === estacao ? '#ffffff' : '#8fbdfb'} />
              <Blocos de={furo} cor={AZUL} />
            </g>
          ))}
          <rect ref={pacote} width="2" height="2" fill="#ffffff" style={{ opacity: 0 }} />
        </svg>
        {nos.map((nome, i) => (
          <span
            key={i}
            className={i === estacao ? 'rotulo-no aceso' : 'rotulo-no'}
            style={{ left: `${ROTULOS[i][0]}%`, top: `${ROTULOS[i][1]}%` }}
          >
            {nome}
          </span>
        ))}
      </div>
      <div className="legenda">
        <span>{passos[estacao]}</span>
        <button type="button" onClick={() => mandar.current()}>
          {botao}
        </button>
      </div>
    </div>
  )
}
