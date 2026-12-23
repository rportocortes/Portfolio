import { useCallback, useState } from 'react'
import { Abertura } from './abertura/Abertura'
import { Apresentacao } from './apresentacao/Apresentacao'
import { Carregamento } from './carregamento/Carregamento'
import { Projetos } from './projetos/Projetos'
import { semMovimento } from './movimento'

export function App() {
  const [pronta, setPronta] = useState(false)
  // Quem pede menos movimento vai direto para a página.
  const [comTela] = useState(() => !semMovimento())
  const [revelada, setRevelada] = useState(!comTela)
  const aoFicarPronta = useCallback(() => setPronta(true), [])
  const aoAbrir = useCallback(() => setRevelada(true), [])

  return (
    <>
      {comTela && <Carregamento pronta={pronta} aoAbrir={aoAbrir} />}
      <main>
        <Abertura revelada={revelada} aoFicarPronta={aoFicarPronta} />
        <Apresentacao />
        <Projetos />
      </main>
    </>
  )
}
