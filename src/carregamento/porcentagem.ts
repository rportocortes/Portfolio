/** Tempo mínimo da contagem, em milissegundos: o suficiente para ler, sem virar espera. */
export const DURACAO = 1100
/** Se algo travar no carregamento, a página abre mesmo assim. */
export const LIMITE = 4000

/** Conta até 90 com o tempo e só passa disso quando a página está mesmo pronta. */
export function porcentagem(tempo: number, pronta: boolean) {
  const t = Math.min(1, Math.max(0, tempo / DURACAO))
  const contagem = 100 * (1 - (1 - t) ** 2)
  return pronta || tempo >= LIMITE ? contagem : Math.min(90, contagem)
}

/** Posição das rodas de centena, dezena e unidade: cada uma gira quando a da direita passa do 9. */
export function rodas(valor: number) {
  return [
    Math.max(0, valor - 99),
    (Math.floor(valor / 10) % 10) + Math.max(0, (valor % 10) - 9),
    valor % 10,
  ]
}
