import { useEffect, useRef, type CSSProperties } from 'react'

/** Vez de um elemento `surge` ou `mascara` aparecer dentro do seu grupo, a partir de 0. */
export const ordem = (vez: number) => ({ '--ordem': vez }) as CSSProperties

/** Marca o grupo com `visto` quando ele entra na tela. A classe só liga a animação do CSS. */
export function useAparecer<T extends HTMLElement>() {
  const grupo = useRef<T>(null)
  useEffect(() => {
    const e = grupo.current
    if (!e) return
    const olho = new IntersectionObserver(
      ([i]) => {
        if (!i.isIntersecting) return
        e.dataset.visto = ''
        olho.disconnect()
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    olho.observe(e)
    return () => olho.disconnect()
  }, [])
  return grupo
}
