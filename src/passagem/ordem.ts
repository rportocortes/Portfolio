import { type CSSProperties } from 'react'

/** Vez de um elemento `surge` aparecer depois da chuva, a partir de 0. */
export const ordem = (vez: number) => ({ '--ordem': vez }) as CSSProperties

/** Trechos do curso de rolagem: até `pausa` nada acontece, e a chuva acaba em `fim`. */
export const CHUVA = {
  inicio: { pausa: 0, fim: 0.9 },
  // A lista de projetos fica parada um pouco, inteira na tela, antes de a chuva começar.
  contato: { pausa: 0.32, fim: 0.92 },
}

/** Tempo para tudo aparecer na segunda tela, em milissegundos. Até lá a página espera. */
export const ENTRADA = 2500
