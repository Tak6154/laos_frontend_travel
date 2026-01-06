import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { buildGoogleAuthorizeUrl, createOAuthState } from '../services/authService'
import type { OAuthProvider } from '../services/authService'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'

function isProvider(v: string | undefined): v is OAuthProvider {
  return v === 'google'
}

export default function AuthStartPage() {
  const params = useParams()
  const provider = params.provider

  useEffect(() => {
    if (!isProvider(provider)) return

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
    sessionStorage.setItem('mt_oauth_provider', provider)
    sessionStorage.setItem('mt_oauth_state', state)
    sessionStorage.setItem('mt_oauth_redirect_uri', redirectUri)

    const url = buildGoogleAuthorizeUrl({ clientId, redirectUri, state })
    window.location.assign(url)
  }, [provider])

  if (!isProvider(provider)) {
    return <Navigate to="/login" replace />
  }

  return (
    <PageShell outerClassName="py-10">
      <Card>
        <div className="flex items-center gap-3">
          <Spinner />
          <p className="text-slate-700">{provider} 로그인으로 이동 중...</p>
        </div>
        <p className="mt-3 text-sm text-slate-500">
          잠시만 기다려 주세요. 자동으로 전환되지 않으면 뒤로 가서 다시 시도해 주세요.
        </p>
      </Card>
    </PageShell>
  )
}
