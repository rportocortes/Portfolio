import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import './estilos.css'
import { App } from './App'
import { manterEnderecoLimpo, recomecarAoRecarregar } from './rolagem'

recomecarAoRecarregar()
manterEnderecoLimpo()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
