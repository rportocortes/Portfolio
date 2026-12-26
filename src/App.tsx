import { useCallback, useEffect, useMemo, useState } from 'react'
import { Abertura } from './abertura/Abertura'
import { Apresentacao } from './apresentacao/Apresentacao'
import { Carregamento } from './carregamento/Carregamento'
import { Contato } from './contato/Contato'
import { guardarIdioma, IdiomaAtual, lerIdioma } from './idioma'
import { Formacao } from './formacao/Formacao'
import { semMovimento } from './movimento'
import { Borda } from './passagem/Borda'
import { Projetos } from './projetos/Projetos'
import { ligarRolagemSuave } from './rolagem'
import { Servicos } from './servicos/Servicos'
import { Tecnologias } from './tecnologias/Tecnologias'
import { Trajetoria } from './trajetoria/Trajetoria'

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
        <Apresentacao />
        <Borda tipo="paraGelo" />
        <Servicos />
        <Borda tipo="paraNoite" />
        <Tecnologias />
        <Borda tipo="paraBranco" />
        <Trajetoria />
        <Borda tipo="paraGelo" />
        <Formacao />
        <Borda tipo="geloParaBranco" />
        <Projetos />
        <Contato />
      </main>
    </IdiomaAtual.Provider>
  )
}
