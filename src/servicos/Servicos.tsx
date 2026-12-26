import { useEffect, useRef, useState } from 'react'
import { useTextos } from '../idioma'
import { CenaApi, CenaIa, CenaIntegracao } from './Cenas'
import './servicos.css'

const CENAS = [
  { Cena: CenaApi, cor: 'azul' },
  { Cena: CenaIntegracao, cor: 'claro' },
  { Cena: CenaIa, cor: 'escuro' },
]

/** Um serviço por vez: o painel parado troca de cena conforme a pessoa lê. */
export function Servicos() {
  const { titulo, itens } = useTextos().servicos
  const [atual, setAtual] = useState(0)
  const lista = useRef<HTMLOListElement>(null)

  useEffect(() => {
    if (!lista.current || !('IntersectionObserver' in window)) return
    const linhas = [...lista.current.children]
    // Vale o serviço que cruza o meio da tela.
    const olho = new IntersectionObserver(
      (vistos) => {
        for (const v of vistos) if (v.isIntersecting) setAtual(linhas.indexOf(v.target))
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    for (const linha of linhas) olho.observe(linha)
    return () => olho.disconnect()
  }, [])

  return (
    <section className="secao servicos" id="servicos" aria-labelledby="titulo-servicos">
      <h2 id="titulo-servicos">{titulo}</h2>
      <ol ref={lista}>
        {itens.map(({ nome, texto }, i) => {
          const { Cena, cor } = CENAS[i]
          return (
            <li key={cor} className={i === atual ? 'atual' : ''}>
              <div className={`cena-servico ${cor}`}>
                <Cena />
              </div>
              <h3>{nome}</h3>
              <p>{texto}</p>
            </li>
          )
        })}
      </ol>
      <div className="painel" aria-hidden="true">
        {CENAS.map(({ Cena, cor }, i) => (
          <div key={cor} className={`cena-servico ${cor} ${i <= atual ? 'na-frente' : ''}`}>
            <Cena />
          </div>
        ))}
      </div>
    </section>
  )
}
