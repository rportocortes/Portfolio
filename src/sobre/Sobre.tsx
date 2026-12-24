import retrato from './retrato.png'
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
          Trabalho na Engrenagem Digital com aplicações SaaS, APIs e integrações entre sistemas.
        </p>
        <p>
          Estudo Análise e Desenvolvimento de Sistemas no SENAI Fatesg e uso agentes de IA no dia a
          dia do desenvolvimento. Moro em Anápolis, Goiás.
        </p>
        <a className="botao cheio" href="/Rafael-Porto-CV.pdf" download>
          Baixar currículo
        </a>
      </div>
    </section>
  )
}
