/** Tempo mínimo da contagem, em milissegundos: o suficiente para ler, sem virar espera. */
export const DURACAO = 1100
/** Se algo travar no carregamento, a página abre mesmo assim. */
export const LIMITE = 4000

/** Conta até 90 com o tempo e só passa disso quando a página está mesmo pronta. */
export function porcentagem(tempo: number, pronta: boolean) {
  const t = Math.min(1, Math.max(0, tempo / DURACAO))
  const contagem = Math.round(100 * (1 - (1 - t) ** 2))
  return pronta || tempo >= LIMITE ? contagem : Math.min(90, contagem)
}
