import { useCallback, useEffect, useMemo, useState } from 'react'
import { Abertura } from './abertura/Abertura'
import { Carregamento } from './carregamento/Carregamento'
import { Contato } from './contato/Contato'
import { Experiencia } from './experiencia/Experiencia'
import { guardarIdioma, IdiomaAtual, lerIdioma } from './idioma'
import { semMovimento } from './movimento'
import { Projetos } from './projetos/Projetos'
import { ligarRolagemSuave } from './rolagem'
import { Sobre } from './sobre/Sobre'
import { Tecnologias } from './tecnologias/Tecnologias'

export function App() {
  const [pronta, setPronta] = useState(false)
  // Quem pede menos movimento vai direto para a página.
  const [comTela] = useState(() => !semMovimento())
  const [revelada, setRevelada] = useState(!comTela)
  const [idioma, trocar] = useState(lerIdioma)
  const aoFicarPronta = useCallback(() => setPronta(true), [])
  const aoAbrir = useCallback(() => setRevelada(true), [])
  const contexto = useMemo(() => ({ idioma, trocar }), [idioma])

  useEffect(() => guardarIdioma(idioma), [idioma])
  // Só depois que a tela de carregamento sai da frente.
  useEffect(() => (revelada ? ligarRolagemSuave() : undefined), [revelada])

  return (
    <IdiomaAtual.Provider value={contexto}>
      {comTela && <Carregamento pronta={pronta} aoAbrir={aoAbrir} />}
      <main>
        <Abertura revelada={revelada} aoFicarPronta={aoFicarPronta} />
        <Projetos />
        <Sobre />
        <Experiencia />
        <Tecnologias />
        <Contato />
      </main>
    </IdiomaAtual.Provider>
  )
}
