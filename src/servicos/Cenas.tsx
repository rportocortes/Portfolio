import type { ReactNode } from 'react'

// Cenas em pixels, numa grade de 24 por 16. As cores vão no próprio desenho para o Figma ler igual.
const [BRANCO, NOITE, AZUL, CLARO] = ['#fff', '#0a0a0c', '#1f5fc8', '#8fbdfb']

export type Bloco = [x: number, y: number, l: number, a: number]
export const Blocos = ({ de, cor }: { de: Bloco[]; cor: string }) => (
  <path fill={cor} d={de.map(([x, y, l, a]) => `M${x} ${y}h${l}v${a}h-${l}z`).join('')} />
)
const Cena = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 16" aria-hidden="true" shapeRendering="crispEdges">
    {children}
  </svg>
)

/** Um pedido sai da tela, chega ao servidor e a resposta volta. */
export const CenaApi = () => (
  <Cena>
    <Blocos
      cor={BRANCO}
      de={[
        [2, 3, 8, 2],
        [2, 5, 1, 7],
        [9, 5, 1, 7],
        [2, 12, 8, 1],
        [4, 7, 4, 1],
        [4, 9, 3, 1],
        [15, 3, 7, 2],
        [15, 7, 7, 2],
        [15, 11, 7, 2],
      ]}
    />
    <Blocos
      cor={AZUL}
      de={[
        [3, 4, 1, 1],
        [5, 4, 1, 1],
      ]}
    />
    <rect className="vai" x="10" y="6" width="1" height="1" fill={CLARO} />
    <rect className="volta" x="14" y="9" width="1" height="1" fill={BRANCO} />
    {[3, 7, 11].map((y, i) => (
      <rect
        key={y}
        className="luz"
        style={{ animationDelay: `${i * 0.4}s` }}
        x="20"
        y={y + 0.5}
        width="1"
        height="1"
        fill={AZUL}
      />
    ))}
  </Cena>
)

/** Três sistemas ligados, com os dados passando de um para o outro. */
export const CenaIntegracao = () => (
  <Cena>
    <Blocos
      cor={NOITE}
      de={[
        [1, 5, 6, 1],
        [1, 10, 6, 1],
        [1, 6, 1, 4],
        [6, 6, 1, 4],
        [9, 4, 6, 8],
        [17, 5, 6, 1],
        [17, 10, 6, 1],
        [17, 6, 1, 4],
        [22, 6, 1, 4],
        [3, 7, 2, 2],
        [19, 7, 2, 2],
      ]}
    />
    <Blocos
      cor={CLARO}
      de={[
        [11, 6, 2, 1],
        [10, 7, 1, 2],
        [13, 7, 1, 2],
        [11, 9, 2, 1],
      ]}
    />
    <rect className="passa" x="7" y="7" width="1" height="1" fill={AZUL} />
    <rect className="passa volta-2" x="16" y="8" width="1" height="1" fill={BRANCO} />
    <rect className="passa" x="15" y="7" width="1" height="1" fill={AZUL} />
    <rect className="passa volta-2" x="8" y="8" width="1" height="1" fill={BRANCO} />
  </Cena>
)

/** O agente recebe uma tarefa e aciona as próximas, uma de cada vez. */
export const CenaIa = () => (
  <Cena>
    <Blocos
      cor={CLARO}
      de={[
        [1, 6, 3, 3],
        [11, 1, 1, 2],
        [8, 3, 7, 9],
        [7, 6, 1, 3],
        [15, 6, 1, 3],
      ]}
    />
    <rect className="olho" x="9" y="5" width="2" height="2" fill={NOITE} />
    <rect className="olho" x="12" y="5" width="2" height="2" fill={NOITE} />
    <Blocos cor={NOITE} de={[[10, 9, 3, 1]]} />
    <rect className="passa" x="4" y="7" width="1" height="1" fill={BRANCO} />
    {[1, 6, 11].map((y, i) => (
      <g key={y}>
        <Blocos cor="#3b80e8" de={[[19, y, 4, 4]]} />
        <rect
          className="feita"
          style={{ animationDelay: `${i * 0.6}s` }}
          x="20"
          y={y + 1}
          width="2"
          height="2"
          fill={BRANCO}
        />
      </g>
    ))}
  </Cena>
)
