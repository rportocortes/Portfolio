import { useEffect, type RefObject } from 'react'
import { semMovimento } from '../movimento'
import { encherLetras } from '../passagem/letras'
import { LETRAS } from '../passagem/ordem'

/** Parte do trecho de cada um: as duas palavras do título juntas, e o cargo no fim delas. */
const TITULO = { de: 0, ate: 0.72 }
const CARGO = { de: 0.55, ate: 1 }

/** O mesmo ritmo da maré do fundo. */
const QUADRO_LENTO = 1000 / 20

/** Enche as partes marcadas com `letras` enquanto a tela está presa. */
export function useLetras(raiz: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const trilho = raiz.current?.closest<HTMLElement>('.trilho')
    const cena = raiz.current?.closest<HTMLElement>('.cena')
    if (!raiz.current || !trilho || !cena) return
    const partes = [...raiz.current.querySelectorAll<HTMLElement>('.letras')]
    const parado = semMovimento()
    let id = 0
    let antes = -1
    let ultimo = 0
    const desenhar = (agora: number) => {
      id = 0
      const { top, height } = trilho.getBoundingClientRect()
      const fracao = -top / (height - cena.offsetHeight)
      const p = parado
        ? 1
        : Math.min(1, Math.max(0, (fracao - LETRAS.comeco) / (LETRAS.fim - LETRAS.comeco)))
      // No meio do caminho a crista continua ondulando, mesmo com a rolagem parada.
      if (p > 0 && p < 1) id = requestAnimationFrame(desenhar)
      if (p === antes && (p === 0 || p === 1 || agora - ultimo < QUADRO_LENTO)) return
      antes = p
      ultimo = agora
      const lado = window.innerWidth <= 700 ? 8 : 12
      const origem = cena.getBoundingClientRect()
      partes.forEach((parte) => {
        const sobreAzul = parte.matches('.cargo')
        const { de, ate } = sobreAzul ? CARGO : TITULO
        // O arredondamento deixaria a última parte em 0,9999, sem nunca encher.
        const cru = Math.max(0, (p - de) / (ate - de))
        const q = cru > 0.999 ? 1 : cru
        // Cheia, volta a ser texto comum da página.
        parte.classList.toggle('cheia', q === 1)
        const tela = parte.querySelector('canvas')
        if (!tela || q === 1) return
        // No cargo, que é menor, meio quadrado: inteiro, ele cobriria letras demais de uma vez.
        const menor = sobreAzul ? lado / 2 : lado
        encherLetras(parte, tela, { p: q, lado: menor, segundos: agora / 1000, origem, sobreAzul })
      })
    }
    const pedir = () => {
      if (!id) id = requestAnimationFrame(desenhar)
    }
    const refazer = () => {
      antes = -1
      pedir()
    }
    pedir()
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', refazer)
    // A fonte e a troca de idioma mudam o desenho das letras.
    const tamanho = new ResizeObserver(refazer)
    for (const parte of partes) tamanho.observe(parte)
    return () => {
      cancelAnimationFrame(id)
      tamanho.disconnect()
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', refazer)
    }
  }, [raiz])
}
