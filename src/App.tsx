// 파일: src/App.tsx
// 설명: 애플리케이션의 최상위 레이아웃/라우팅 컨테이너입니다.
import { Navigate, Route, Routes } from 'react-router-dom'
import AuthCallbackPage from './pages/AuthCallbackPage'
import AuthStartPage from './pages/AuthStartPage'
import LoginPage from './pages/LoginPage'
import PlannerPage from './pages/PlannerPage'
import FollowupQuestionPage from './pages/FollowupQuestionPage'
import ResultPage from './pages/ResultPage'
import { isAuthed } from './storage/authStorage'

/**
 * 인증이 필요한 라우트를 보호하는 컴포넌트입니다.
 * 사용자가 인증되지 않은 경우, 로그인 페이지로 리디렉션합니다.
 * @param {object} props - 컴포넌트 속성
 * @param {React.ReactNode} props.children - 래핑된 자식 컴포넌트
 * @returns {JSX.Element} - 인증 상태에 따라 자식 컴포넌트 또는 리디렉션을 렌더링합니다.
 */
function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!isAuthed()) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/auth/start" element={<AuthStartPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/planner"
        element={
          <RequireAuth>
            <PlannerPage />
          </RequireAuth>
        }
      />
      <Route
        path="/planner/question"
        element={
          <RequireAuth>
            <FollowupQuestionPage />
          </RequireAuth>
        }
      />
      <Route
        path="/result"
        element={
          <RequireAuth>
            <ResultPage />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
