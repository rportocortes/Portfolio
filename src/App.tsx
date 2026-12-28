import { useCallback, useEffect, useMemo, useState } from 'react'
import { Abertura } from './abertura/Abertura'
import { Carregamento } from './carregamento/Carregamento'
import { Contato } from './contato/Contato'
import { Formacao } from './formacao/Formacao'
import { Experiencia } from './experiencia/Experiencia'
import { manterLugarAoGirar } from './girar'
import { guardarIdioma, IdiomaAtual, lerIdioma } from './idioma'
import { semMovimento } from './movimento'
import { Borda } from './passagem/Borda'
import { Projetos } from './projetos/Projetos'
import { irParaSecaoDoEndereco, ligarRolagemSuave } from './rolagem'
import { Menu } from './sobre/Menu'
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
  useEffect(irParaSecaoDoEndereco, [])
  useEffect(manterLugarAoGirar, [])
  // Só depois que a tela de carregamento sai da frente.
  useEffect(() => (revelada ? ligarRolagemSuave() : undefined), [revelada])

  return (
    <IdiomaAtual.Provider value={contexto}>
      {comTela && <Carregamento pronta={pronta} aoAbrir={aoAbrir} />}
      <Menu />
      <main id="inicio">
        <Abertura revelada={revelada} aoFicarPronta={aoFicarPronta} />
        <Sobre />
        <Borda tipo="azulParaBranco" />
        <Projetos />
        <Borda tipo="brancoComAzul" />
        <Experiencia />
        <Borda tipo="paraGelo" />
        <Formacao />
        <Borda tipo="paraNoite" />
        <Tecnologias />
        <Contato />
      </main>
    </IdiomaAtual.Provider>
  )
}
