import retrato from './retrato.png'
import { Trajetoria } from './Trajetoria'
import './sobre.css'

export function Sobre() {
  return (
    <section className="secao sobre" id="sobre" aria-labelledby="titulo-sobre">
      <img
        src={retrato}
        alt="Retrato de Rafael Porto em pixels azuis"
        width="112"
        height="140"
        loading="lazy"
      />
      <div>
        <h2 id="titulo-sobre">Sobre mim</h2>
        <p className="destaque">
          Sou assistente de desenvolvimento de software na Engrenagem Digital, onde trabalho com
          aplicações SaaS, APIs e integrações entre sistemas.
        </p>
        <p>
          Crio funcionalidades, corrijo bugs e cuido de automações e soluções de inteligência
          artificial. Uso LLMs e agentes de IA no dia a dia do desenvolvimento. Moro em Anápolis,
          Goiás.
        </p>
        <a className="botao cheio" href="/Rafael-Porto-CV.pdf" download>
          Baixar currículo
        </a>
      </div>
      <Trajetoria />
    </section>
  )
}
