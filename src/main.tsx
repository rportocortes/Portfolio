import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import './estilos.css'
import { App } from './App'
import { recomecarAoRecarregar } from './rolagem'

recomecarAoRecarregar()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
