/** Trechos do curso de rolagem: até `pausa` nada acontece, e a chuva acaba em `fim`. */
export const CHUVA = {
  // Depois da chuva, a tela continua presa enquanto as letras de Sobre mim se enchem.
  inicio: { pausa: 0, fim: 0.465 },
  // A lista de projetos fica parada um pouco, inteira na tela, antes de a chuva começar.
  contato: { pausa: 0.32, fim: 0.92 },
}

/** Tempo para tudo aparecer depois da chuva, em milissegundos. */
export const ENTRADA = 2500

/** Trecho do mesmo curso em que as letras de Sobre mim se enchem de quadrados. */
export const LETRAS = { comeco: 0.475, fim: 0.94 }

/** Fração (0 a 1) da chuva em que o conteúdo começa a chegar junto com ela. */
export const CHEGADA = 0.6
