import { useCallback, useEffect, useState } from 'react'
import { Abertura } from './abertura/Abertura'
import { Apresentacao } from './apresentacao/Apresentacao'
import { Carregamento } from './carregamento/Carregamento'
import { Contato, Rodape } from './contato/Contato'
import { Projetos } from './projetos/Projetos'
import { ligarRolagemSuave } from './rolagem'
import { Servicos } from './servicos/Servicos'
import { Sobre } from './sobre/Sobre'
import { Tecnologias } from './tecnologias/Tecnologias'
import { Trajetoria } from './trajetoria/Trajetoria'
import { semMovimento } from './movimento'

export function App() {
  const [pronta, setPronta] = useState(false)
  // Quem pede menos movimento vai direto para a página.
  const [comTela] = useState(() => !semMovimento())
  const [revelada, setRevelada] = useState(!comTela)
  const aoFicarPronta = useCallback(() => setPronta(true), [])
  const aoAbrir = useCallback(() => setRevelada(true), [])

  // Só depois que a tela de carregamento sai da frente.
  useEffect(() => (revelada ? ligarRolagemSuave() : undefined), [revelada])

  return (
    <>
      {comTela && <Carregamento pronta={pronta} aoAbrir={aoAbrir} />}
      <main>
        <Abertura revelada={revelada} aoFicarPronta={aoFicarPronta} />
        <Apresentacao />
        <Projetos />
        <Servicos />
        <Tecnologias />
        <Sobre />
        <Trajetoria />
        <Contato />
      </main>
      <Rodape />
    </>
  )
}
