// 파일: src/pages/LoginPage.tsx
// 설명: 로컬 로그인 및 회원가입 화면을 렌더링하고 인증 흐름을 시작/완료합니다.
import { useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import ToggleTabs from '../components/ui/ToggleTabs'
import SettingsModal from '../components/ui/SettingsModal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Alert from '../components/ui/Alert'
import Divider from '../components/ui/Divider'
import { setAuthed } from '../storage/authStorage'
import { postLogin, postRegister, } from '../services/api'
import { useTranslation } from 'react-i18next'

// LoginPage: 로컬 로그인 / 회원가입 및 소셜 시작점
// - 로컬 로그인: `/login` 엔드포인트 호출 (accessToken 응답 시 세션 설정)
// - 회원가입: `/register` 호출 후 토큰 미지급 시 자동 로그인 시도
// - 소셜 로그인 버튼은 OAuth 시작 페이지(`/auth/start`)로 라우팅합니다.
// 주의: `completeAuthAndGo`는 응답의 다양한 토큰 키(accessToken|token, refreshToken|refreshtoken)를 지원합니다.

/**
 * 로그인 및 회원가입 페이지 컴포넌트
 * - 로컬 로그인/회원가입 폼을 렌더링하고 서버와 통신합니다.
 * - 소셜 로그인 시작은 `/auth/start`로 라우팅합니다.
 */
export default function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const { t } = useTranslation()

  const [loginId, setLoginId] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [signupEmail, setSignupEmail] = useState('')
  const [signupUsername, setSignupUsername] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupPasswordConfirm, setSignupPasswordConfirm] = useState('')

  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  /**
   * 인증 응답을 처리하고 사용자를 플래너 페이지로 리디렉션합니다.
   * 다양한 백엔드 API와의 호환성을 위해 여러 토큰 키(예: accessToken/token, refreshToken/refreshtoken)를 지원합니다.
   * @param _email - 현재 사용되지 않지만 나중을 위해 예약된 이메일 파라미터
   * @param response - 인증 API의 응답 객체
   */
  const completeAuthAndGo = (
    _email: string,
    response: { accessToken?: string; token?: string; userNum?: string | number; refreshToken?: string }
  ) => {
    const accessToken = response.accessToken ?? response.token
    // support snake_case refreshtoken from some backends
    const refreshToken = response.refreshToken ?? ((response as unknown as Record<string, unknown>)['refreshtoken'] as string | undefined)
    setAuthed(accessToken, refreshToken)
    navigate('/planner', { replace: true })
  }

  const onSocialLogin = () => {
    navigate('/auth/start')
  }

  const onSubmitLogin = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const localId = loginId.trim()
    const password = loginPassword

    setIsSubmitting(true)
    try {
      const res = await postLogin({ localId, password })
      completeAuthAndGo(localId, res)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setFormError(msg || '로그인 중 오류가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const onSubmitSignup = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const email = signupEmail.trim()
    const username = signupUsername.trim()

    if (signupPassword.length < 6) {
      setFormError(t('loginPage.errorMSG.passwordShort'))
      return
    }

    if (signupPassword !== signupPasswordConfirm) {
      setFormError(t('loginPage.errorMSG.passwordMismatch'))
      return
    }

    setIsSubmitting(true)
    try {
      const registerRes = await postRegister({
        localId: username,
        nickname: username,
        password: signupPassword,
        email,
        // 'email-code': signupEmailCode.trim(),
      })

      // 일부 백엔드는 회원가입 응답에 토큰을 주지 않으므로, 없으면 바로 로그인 시도
      if (registerRes.accessToken || registerRes.token) {
        completeAuthAndGo(email, registerRes)
      } else {
        const loginRes = await postLogin({ localId: username, password: signupPassword })
        completeAuthAndGo(email, loginRes)
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      // Match error messages from backend
      if (typeof msg === 'string' && msg.includes('이미 사용 중인 ID')) {
        setFormError(t('loginPage.errorMSG.idInUse'))
      } else if (typeof msg === 'string' && msg.includes('이미 사용 중인 이메일')) {
        setFormError(t('loginPage.errorMSG.emailInUse'))
      } else {
        setFormError(msg || '로그인 중 오류가 발생했습니다.')
      }
    } finally {
      setIsSubmitting(false)  
    }

  }

  return (
    <PageShell outerClassName="py-10">
      <Card>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">MBTI Travel</h1>
          <SettingsModal />
        </div>
        
        <p className="mt-1 text-sm text-slate-600">{t('loginPage.message')}</p>


        <div className="mt-5">
          <ToggleTabs
            value={mode}
            onChange={(next) => {
              setMode(next)
              setFormError(null)
            }}
            left={{ value: 'login', label: t('loginPage.login') }}
            right={{ value: 'signup', label: t('loginPage.register') }}
          />
        </div>

        <div className="mt-5">
          {formError && <Alert type="error" className="mb-4">{formError}</Alert>}

          {mode === 'login' ? (
            <form className="space-y-4" onSubmit={onSubmitLogin}>
                <Input
                  id="loginId"
                  type="text"
                  label={t("loginPage.id")}
                  required
                  value={loginId}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setLoginId(e.target.value)}
                  placeholder="your_id"
                />

                <Input
                  id="loginPassword"
                  type="password"
                  label={t("loginPage.password")}
                  required
                  value={loginPassword}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                />

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="primary"
                  fullWidth
                >
                  {isSubmitting ? t('loginPage.loginING') : t('loginPage.login')}
                </Button>

                {/* <p className="text-xs text-slate-500">
                  데모용 UI입니다. 실제 인증은 연결되어 있지 않습니다.
                </p> */}
            </form>
          ) : (
            <form className="space-y-4" onSubmit={onSubmitSignup}>
                <Input
                  id="signupEmail"
                  type="email"
                  label={t('loginPage.Email')}
                  required
                  value={signupEmail}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                />

                <Input
                  id="signupUsername"
                  type="text"
                  label={t("loginPage.id")}
                  required
                  value={signupUsername}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setSignupUsername(e.target.value)}
                  placeholder={t("loginPage.placeholder.id")}
                />

                <Input
                  id="signupPassword"
                  type="password"
                  label={t("loginPage.password")}
                  required
                  value={signupPassword}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setSignupPassword(e.target.value)}
                  placeholder={t("loginPage.placeholder.password")}
                />

                <Input
                  id="signupPasswordConfirm"
                  type="password"
                  label={t("loginPage.checkPW")}
                  required
                  value={signupPasswordConfirm}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setSignupPasswordConfirm(e.target.value)}
                  placeholder={t("loginPage.placeholder.checkPW")}
                />

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  variant="primary"
                  fullWidth
                >
                  {isSubmitting ? t('loginPage.registerING') : t('loginPage.register')}
                </Button>

                <p className="text-xs text-slate-500">
                  {t('loginPage.registerMSG')}
                </p>
            </form>
          )}

          <Divider text={t('loginPage.or')} className="my-5" />

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              onClick={onSocialLogin}
              variant="outline"
              fullWidth
            >
              Google
            </Button>
          </div>
        </div>
      </Card>
    </PageShell>
  )
}
