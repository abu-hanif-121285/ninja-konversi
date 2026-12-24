/// <reference types="vite/client" />
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)

if (
  import.meta.env.PROD &&
  location.protocol !== 'file:' &&
  'serviceWorker' in navigator &&
  window.isSecureContext
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./offline.js').catch(() => {
      console.warn('Mode offline tidak tersedia di peramban ini.')
    })
  })
}
