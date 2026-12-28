/** Uma parte da página e o quanto dela já passou. */
type Lugar = { parte: HTMLElement; quanto: number }

/** A parte presa de uma passagem conta de 0 a 1; o que vem depois dela, em alturas de tela. */
const presa = (parte: HTMLElement) => {
  const cena = parte.querySelector<HTMLElement>(':scope > .cena')
  const tela = cena?.offsetHeight ?? parte.offsetHeight
  return { tela, curso: cena ? parte.offsetHeight - tela : 0 }
}

function ondeEsta(): Lugar | null {
  // Uma seção pode cobrir a anterior: vale a última que já chegou ao alto da tela.
  const parte = [...document.querySelectorAll<HTMLElement>('main > :not(.abertura)')]
    .filter((e) => e.getBoundingClientRect().top <= 1)
    .pop()
  if (!parte) return null
  const passou = -parte.getBoundingClientRect().top
  const { tela, curso } = presa(parte)
  return { parte, quanto: passou < curso ? passou / curso : 1 + (passou - curso) / tela }
}

/** Girar o celular muda todas as alturas: a página volta para o ponto que a pessoa estava vendo. */
export function manterLugarAoGirar() {
  const emPe = () => window.innerHeight >= window.innerWidth
  let antes = emPe()
  let lugar = ondeEsta()
  const guardar = () => {
    // A rolagem que o próprio giro provoca não conta.
    if (emPe() === antes) lugar = ondeEsta()
  }
  const girar = () => {
    if (emPe() === antes) return
    antes = emPe()
    if (!lugar) return
    const { parte, quanto } = lugar
    const { tela, curso } = presa(parte)
    const passou = quanto < 1 ? quanto * curso : curso + (quanto - 1) * tela
    window.scrollBy({ top: parte.getBoundingClientRect().top + passou, behavior: 'instant' })
  }
  window.addEventListener('scroll', guardar, { passive: true })
  window.addEventListener('resize', girar)
  return () => {
    window.removeEventListener('scroll', guardar)
    window.removeEventListener('resize', girar)
  }
}
