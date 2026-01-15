// 파일: src/pages/AuthStartPage.tsx
// 설명: 소셜(OAuth) 로그인 시작 시 구글 인가 URL로 리다이렉트합니다.
import { useEffect } from 'react'
import { buildGoogleAuthorizeUrl, createOAuthState } from '../services/authService'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'

/**
 * OAuth 시작 페이지
 * - 구글 인가 URL을 생성하고 사용자를 해당 URL로 리다이렉트합니다.
 */
export default function AuthStartPage() {
  useEffect(() => {
    const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim()
    if (!clientId) {
      // 환경변수가 없으면 로그인 화면으로 돌려보낸다.
      window.location.assign('/login')
      return
    }

    const redirectUri =
      (import.meta.env.VITE_GOOGLE_REDIRECT_URI as string | undefined)?.trim() ||
      `${window.location.origin}/auth/callback`

    const state = createOAuthState()
    sessionStorage.setItem('mt_oauth_state', state)
    sessionStorage.setItem('mt_oauth_redirect_uri', redirectUri)

    const url = buildGoogleAuthorizeUrl({ clientId, redirectUri, state })
    window.location.assign(url)
  }, [])

  return (
    <PageShell outerClassName="py-10">
      <Card>
        <div className="flex items-center gap-3">
          <Spinner />
          <p className="text-slate-700">구글 로그인으로 이동 중...</p>
        </div>
        <p className="mt-3 text-sm text-slate-500">
          잠시만 기다려 주세요. 자동으로 전환되지 않으면 뒤로 가서 다시 시도해 주세요.
        </p>
      </Card>
    </PageShell>
  )
}
