/** Desenho em pixels feito de texto: cada # é um quadrado. É só decoração, o cartão já tem o nome. */
export function Arte({ desenho }: { desenho: string[] }) {
  const d = desenho
    .flatMap((linha, y) =>
      [...linha.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`),
    )
    .join('')
  return (
    <svg viewBox={`0 0 ${desenho[0].length} ${desenho.length}`} aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
