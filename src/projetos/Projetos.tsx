import { useState } from 'react'
import { Arte } from './Arte'
import { CARRO, LISTA, ROBO } from './desenhos'
import { Previa } from './Previa'
import './projetos.css'

const PROJETOS = [
  {
    nome: 'AutoCare',
    resumo: '1º lugar no Startup Weekend Anápolis',
    texto:
      'Manutenção preventiva de veículos. Participei da validação da ideia, do MVP e da apresentação, em 72 horas.',
    link: 'Ver post no LinkedIn',
    href: 'https://www.linkedin.com/feed/update/urn:li:activity:7457610548852035584/',
    arte: CARRO,
    cor: 'azul',
  },
  {
    nome: 'IvyAIDevelopment',
    resumo: 'Desenvolvimento com agentes de IA',
    texto:
      'Método de Ivy Gabriel para criar software com agentes no Claude Code, com testes, revisão e aprovação humana. Uso no dia a dia e ajudo a construir.',
    link: 'Ver repositório do método',
    href: 'https://github.com/ivygabriell/IvyAIDevelopment',
    arte: ROBO,
    cor: 'escuro',
  },
  {
    nome: 'Gerenciador de Tarefas',
    resumo: 'JavaScript e Node.js',
    texto:
      'Aplicação de terminal para criar, listar, atualizar e excluir tarefas, com validação e dados salvos em arquivo.',
    link: 'Ver no GitHub',
    href: 'https://github.com/rportocortes/gerenciador-de-tarefas',
    arte: LISTA,
    cor: 'claro',
  },
]

/** Lista de projetos: com o mouse em cima de um, a imagem dele aparece e segue o ponteiro. */
export function Projetos() {
  const [ativo, setAtivo] = useState(-1)
  return (
    <section className="secao projetos" id="projetos" aria-labelledby="titulo-projetos">
      <h2 id="titulo-projetos" className="rotulo">
        Projetos
      </h2>
      <ul onPointerLeave={() => setAtivo(-1)}>
        {PROJETOS.map(({ nome, resumo, texto, link, href, arte, cor }, i) => (
          <li key={nome} onPointerEnter={(e) => e.pointerType === 'mouse' && setAtivo(i)}>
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
        ))}
      </ul>
      <Previa artes={PROJETOS} ativo={ativo} />
    </section>
  )
}
