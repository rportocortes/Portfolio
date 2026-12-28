const LETRAS = 'aeronsdlimtucvpgbx'

/** Troca letras por outras até `progresso` chegar a 1. Espaços e pontuação nunca mudam. */
export function embaralhar(frase: string, progresso: number, passo: number) {
  return [...frase]
    .map((letra, i) => {
      const ordem = ((i * 7) % frase.length) / frase.length
      if (/[\s.,-]/.test(letra) || ordem < progresso) return letra
      return LETRAS[(i * 5 + passo * 11) % LETRAS.length]
    })
    .join('')
}
