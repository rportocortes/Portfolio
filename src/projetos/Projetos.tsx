import { useState } from 'react'
import { useTextos } from '../idioma'
import { Arte } from './Arte'
import { CARRO, LISTA, ROBO } from './desenhos'
import { Previa } from './Previa'
import './projetos.css'

const PROJETOS = [
  {
    href: 'https://www.linkedin.com/feed/update/urn:li:activity:7457610548852035584/',
    arte: CARRO,
    cor: 'azul',
  },
  { href: 'https://github.com/ivygabriell/IvyAIDevelopment', arte: ROBO, cor: 'escuro' },
  { href: 'https://github.com/rportocortes/gerenciador-de-tarefas', arte: LISTA, cor: 'claro' },
]

/** Lista de projetos: com o mouse em cima de um, a imagem dele aparece e segue o ponteiro. */
export function Projetos() {
  const [ativo, setAtivo] = useState(-1)
  const { secoes, projetos } = useTextos()
  return (
    <section className="secao projetos" id="projetos" aria-labelledby="titulo-projetos">
      <h2 id="titulo-projetos" className="rotulo">
        {secoes.projetos}
      </h2>
      <ul onPointerLeave={() => setAtivo(-1)}>
        {PROJETOS.map(({ href, arte, cor }, i) => {
          const { nome, resumo, texto, link } = projetos.itens[i]
          return (
            <li key={href} onPointerEnter={(e) => e.pointerType === 'mouse' && setAtivo(i)}>
              <div className={`arte ${cor}`}>
                <Arte desenho={arte} />
              </div>
              <h3>{nome}</h3>
              <div className="detalhe">
                <strong>{resumo}</strong>
                <p>{texto}</p>
                <a href={href} target="_blank" rel="noreferrer">
                  {link}
                </a>
              </div>
            </li>
          )
        })}
      </ul>
      <Previa artes={PROJETOS} ativo={ativo} ver={projetos.ver} />
    </section>
  )
}
