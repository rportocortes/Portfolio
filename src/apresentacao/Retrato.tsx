import { useContext, useEffect, useRef, useState } from 'react'
import { semMovimento } from '../movimento'
import { PalcoPronto } from '../passagem/ordem'
import retrato from './retrato.png'

const [L, A] = [112, 140]
const DESCRICAO = 'Retrato de Rafael Porto em pixels azuis'
/** Quanto o retrato leva para se formar, em milissegundos. */
const FORMAR = 2200
const RAIO = 9
// Cores em ABGR, como o canvas guarda.
const [AZUL, MEDIO, CLARO] = [0xffc85f1f, 0xffe8803b, 0xfffbbd8f]

/** O retrato se forma ponto por ponto depois da chuva, e os pontos acendem por onde o mouse passa. */
export function Retrato() {
  const [parado] = useState(semMovimento)
  const pronto = useContext(PalcoPronto)
  const tela = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = tela.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx || !pronto) return
    let id = 0
    let vivo = true
    let inicio = 0
    let pontos: boolean[] = []
    const vez = Float32Array.from({ length: L * A }, () => Math.random())
    const calor = new Float32Array(L * A)
    const imagem = ctx.createImageData(L, A)
    const cores = new Uint32Array(imagem.data.buffer)

    const desenhar = (agora: number) => {
      inicio ||= agora
      const t = (agora - inicio) / FORMAR
      let quente = false
      for (let i = 0; i < cores.length; i++) {
        const idade = t - vez[i] * 0.85
        const k = (calor[i] *= 0.93)
        if (k > 0.1) quente = true
        cores[i] = !pontos[i]
          ? k > 0.35
            ? CLARO
            : 0
          : idade < 0
            ? 0
            : idade < 0.08 || k > 0.5
              ? CLARO
              : idade < 0.15 || k > 0.1
                ? MEDIO
                : AZUL
      }
      ctx.putImageData(imagem, 0, 0)
      id = t < 1.1 || quente ? requestAnimationFrame(desenhar) : 0
    }
    const mover = (e: PointerEvent) => {
      if (!pontos.length) return
      const r = c.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * L
      const y = ((e.clientY - r.top) / r.height) * A
      for (let j = Math.max(0, Math.ceil(y - RAIO)); j < Math.min(A, y + RAIO); j++)
        for (let i = Math.max(0, Math.ceil(x - RAIO)); i < Math.min(L, x + RAIO); i++) {
          const perto = 1 - Math.hypot(i - x, j - y) / RAIO
          if (perto > vez[j * L + i] * 0.6) calor[j * L + i] = 1
        }
      if (!id) id = requestAnimationFrame(desenhar)
    }
    const foto = new Image()
    foto.src = retrato
    foto.decode().then(
      () => {
        if (!vivo) return
        ctx.drawImage(foto, 0, 0)
        const lidos = ctx.getImageData(0, 0, L, A).data
        pontos = Array.from({ length: L * A }, (_, i) => lidos[i * 4] < 128)
        ctx.clearRect(0, 0, L, A)
        id = requestAnimationFrame(desenhar)
      },
      () => undefined,
    )
    c.addEventListener('pointermove', mover)
    return () => {
      vivo = false
      cancelAnimationFrame(id)
      c.removeEventListener('pointermove', mover)
      ctx.clearRect(0, 0, L, A)
    }
  }, [pronto])

  if (parado) return <img className="retrato" src={retrato} alt={DESCRICAO} width={L} height={A} />
  return (
    <canvas className="retrato" ref={tela} width={L} height={A} role="img" aria-label={DESCRICAO} />
  )
}
