import { useState } from 'react'
import type { FormEvent } from 'react'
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
import { AxiosError } from 'axios'


export default function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const { t } = useTranslation()

  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [signupEmail, setSignupEmail] = useState('')
  const [signupUsername, setSignupUsername] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupPasswordConfirm, setSignupPasswordConfirm] = useState('')

  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const completeAuthAndGo = (
    email: string,
    // username?: string,
    accessToken?: string,
    userNum?: string | number,
    refreshToken?: string,
  ) => {
    // Persist auth info (and token if provided) before leaving the page
    setAuthed({ email }, accessToken, userNum, refreshToken)
    navigate('/planner', { replace: true })
  }

  const onSocialLogin = (provider: 'google') => {
    navigate(`/auth/${provider}`)
  }

  const onSubmitLogin = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const email = loginEmail.trim() // localId 역할(회원가입 때 입력한 아이디/이메일)
    const password = loginPassword

    setIsSubmitting(true)
    try {
      const res = await postLogin({ localId: email, password })
      const accessToken = res.accessToken ?? res.token
      completeAuthAndGo(email, accessToken, res.user_num, res.refreshToken)
    } catch (e) {
      setFormError(t('loginPage.errorMSG.loginFailed'))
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
      const regAccessToken = registerRes.accessToken ?? registerRes.token
      if (regAccessToken) {
        completeAuthAndGo(email, 
          // username,
          regAccessToken, registerRes.user_num, registerRes.refreshToken)
      } else {
        const loginRes = await postLogin({ localId: username, password: signupPassword })
        // const finalUsername = loginRes.username ?? username
        const accessToken = loginRes.accessToken ?? loginRes.token
        completeAuthAndGo(email, 
          // finalUsername,
          accessToken, loginRes.user_num, loginRes.refreshToken)
      }
    } catch (e) {
      const error = e as any
      const errorMessage = error.response?.data as string;
      switch (errorMessage) {
        case '이미 사용 중인 ID입니다.':
          setFormError(t('loginPage.errorMSG.idInUse'))
          break;
        case '이미 사용 중인 이메일입니다.':
          setFormError(t('loginPage.errorMSG.emailInUse'))
          break;
        default:
          setFormError(t('loginPage.errorMSG.registerFailed'))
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
                  id="loginEmail"
                  type="text"
                  label={t("loginPage.id")}
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="your_id"
                />

                <Input
                  id="loginPassword"
                  type="password"
                  label={t("loginPage.password")}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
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
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                />

                <Input
                  id="signupUsername"
                  type="text"
                  label={t("loginPage.id")}
                  required
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                  placeholder={t("loginPage.placeholder.id")}
                />

                <Input
                  id="signupPassword"
                  type="password"
                  label={t("loginPage.password")}
                  required
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder={t("loginPage.placeholder.password")}
                />

                <Input
                  id="signupPasswordConfirm"
                  type="password"
                  label={t("loginPage.checkPW")}
                  required
                  value={signupPasswordConfirm}
                  onChange={(e) => setSignupPasswordConfirm(e.target.value)}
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
              onClick={() => onSocialLogin('google')}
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
