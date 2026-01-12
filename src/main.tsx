// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import './i18n.js'
import { restoreSession } from './services/authService'

;(async () => {
  // Try to restore auth before rendering so route guards see correct state
  try {
    await restoreSession()
  } catch {
    // ignore
  }

  createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  )
})()
  