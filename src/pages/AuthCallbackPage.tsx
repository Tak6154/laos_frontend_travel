import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { exchangeCodeForToken } from '../services/authService'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'
import { setAuthed } from '../storage/authStorage'

export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)

  const params = useMemo(() => new URLSearchParams(location.search), [location.search])

  const code = params.get('code')
  // console.log("✅ 인가 코드:", code)
  // console.log("✅ 코드 길이:", code?.length)
  // console.log("✅ 슬래시 포함?:", code?.includes('/'))
  const state = params.get('state')
  const oauthError = params.get('error')
  const oauthErrorDescription = params.get('error_description')

  const immediateError = useMemo(() => {
    if (oauthError) return oauthErrorDescription ? `${oauthError}: ${oauthErrorDescription}` : oauthError
    if (!code) return '인가 코드(code)가 없습니다.'
    if (!state) return 'state 값이 없습니다.'
    const expectedState = sessionStorage.getItem('mt_oauth_state')
    if (!expectedState) return 'state(세션) 값이 없습니다.'
    if (expectedState !== state) return 'state 값이 일치하지 않습니다.'
    return null
  }, [code, oauthError, oauthErrorDescription, state])

  useEffect(() => {
    if (immediateError) return

    const provider = (sessionStorage.getItem('mt_oauth_provider') as 'google' | null) ?? 'google'
    const redirectUri =
      sessionStorage.getItem('mt_oauth_redirect_uri') ?? `${window.location.origin}/auth/callback`

    const finish = (profile: { email: string; username?: string }, accessToken?: string, refreshToken?: string) => {
      setAuthed({ email: profile.email }, accessToken, undefined, refreshToken)
      navigate('/planner', { replace: true })
    }

    // code를 백엔드로 보내 교환
    if (!code) return

    exchangeCodeForToken({ provider, code, redirectUri })
      .then((result) => {
        finish(result.profile, result.token ?? result.accessToken, result.refreshToken)
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : '소셜 로그인에 실패했습니다.')
      })
  }, [code, immediateError, navigate])

  return (
    <PageShell outerClassName="py-10">
      <Card>
        {!immediateError && !error ? (
          <div className="flex items-center gap-3">
            <Spinner />
            <p className="text-slate-700">로그인 처리 중...</p>
          </div>
        ) : (
          <>
            <h1 className="text-lg font-semibold text-slate-900">로그인 실패</h1>
            <p className="mt-2 text-sm text-red-700">{immediateError ?? error}</p>
            <div className="mt-4">
              <Link
                to="/login"
                className="inline-flex rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50"
              >
                로그인으로 돌아가기
              </Link>
            </div>
          </>
        )}
      </Card>
    </PageShell>
  )
}
