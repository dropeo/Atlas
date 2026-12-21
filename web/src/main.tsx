import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

// Depois de um deploy, um separador antigo pode pedir um chunk que já não existe: recarrega uma vez.
window.addEventListener('vite:preloadError', () => {
  const KEY = 'chunk-reload'
  try {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(KEY)) < 30_000) return
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return // sem sessionStorage não há como evitar um ciclo de reloads
  }
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
