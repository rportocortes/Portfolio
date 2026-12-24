import type { CSSProperties } from 'react'

/** Vez de um elemento `surge` aparecer depois da chuva, a partir de 0. */
export const ordem = (vez: number) => ({ '--ordem': vez }) as CSSProperties
