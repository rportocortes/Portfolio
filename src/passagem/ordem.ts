import { createContext, type CSSProperties } from 'react'

/** Vez de um elemento `surge` aparecer depois da chuva, a partir de 0. */
export const ordem = (vez: number) => ({ '--ordem': vez }) as CSSProperties

/** Diz a quem está dentro do Palco se a chuva já terminou. */
export const PalcoPronto = createContext(false)

/** Parte do trilho em que a chuva cai. No resto, a tela fica parada e o conteúdo aparece. */
export const CHUVA = 0.62
