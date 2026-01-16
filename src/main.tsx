// import { StrictMode } from 'react'
// 파일: src/main.tsx
// 설명: 애플리케이션 진입점(렌더링 및 라우팅 초기화)을 담당합니다.
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import './i18n'
import { restoreSession } from './services/authService'

// 즉시 실행 함수(IIFE)를 사용하여 애플리케이션 렌더링 전에 비동기 작업을 수행합니다.
// 이 패턴은 라우트 가드가 정확한 인증 상태를 확인할 수 있도록 렌더링 전에
// 인증 세션을 복원하기 위해 사용됩니다.
;(async () => {
  // 렌더링 전에 인증을 복원하여 라우트 가드가 올바른 상태를 볼 수 있도록 합니다.
  try {
    await restoreSession()
  } catch {
    // 세션 복원에 실패해도 애플리케이션은 계속 진행되어야 하므로 오류를 무시합니다.
    // 로그인 페이지로 리디렉션됩니다.
  }

  createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  )
})()
  