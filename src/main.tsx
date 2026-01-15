// import { StrictMode } from 'react'
// 파일: src/main.tsx
// 설명: 애플리케이션 진입점(렌더링 및 라우팅 초기화)을 담당합니다.
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import './i18n'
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
  