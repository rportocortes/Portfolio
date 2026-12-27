/** Tempos do ciclo da dica, em milissegundos. */
export const CICLO = { surgir: 350, ficar: 2200, sumir: 400, pausa: 1100, entreLetras: 50 }

const TOTAL = CICLO.surgir + CICLO.ficar + CICLO.sumir + CICLO.pausa + 500

/** Estado de uma letra da dica: ela surge embaralhada, fica, some aos poucos e volta. */
export function letraNoCiclo(tempo: number, posicao: number) {
  if (tempo < 0) return { opacidade: 0, embaralhada: true }
  const t = (tempo % TOTAL) - posicao * CICLO.entreLetras
  const inicioDoFim = CICLO.surgir + CICLO.ficar
  if (t < CICLO.surgir) return { opacidade: Math.max(0, t / CICLO.surgir), embaralhada: true }
  if (t < inicioDoFim) return { opacidade: 1, embaralhada: false }
  return { opacidade: Math.max(0, 1 - (t - inicioDoFim) / CICLO.sumir), embaralhada: true }
}
