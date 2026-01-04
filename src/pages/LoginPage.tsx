import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import ToggleTabs from '../components/ui/ToggleTabs'
import { setAuthed } from '../storage/authStorage'
import { postLogin, postRegister, } from '../services/api'
import { useTranslation } from 'react-i18next'


export default function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const { t,i18n } = useTranslation()

  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false)
  const languageMenuRef = useRef<HTMLDivElement | null>(null)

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
      setFormError(t('loginPage.errorMSG.registerFailed'))
    } finally {
      setIsSubmitting(false)
    }

  }
  type LanguageCode = 'ko' | 'en'

  const languageOptions: Array<{ value: LanguageCode; label: string }> = [
    { value: 'ko', label: '한국어' },
    { value: 'en', label: 'English' },
  ]

  const currentLng = ((i18n.resolvedLanguage || i18n.language || 'ko').split('-')[0] ||
    'ko') as LanguageCode

  const currentLabel =
    languageOptions.find((opt) => opt.value === currentLng)?.label ?? '한국어'

  useEffect(() => {
    if (!isLanguageMenuOpen) return

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (languageMenuRef.current?.contains(target)) return
      setIsLanguageMenuOpen(false)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsLanguageMenuOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isLanguageMenuOpen])

  return (
    <PageShell outerClassName="py-10">
      <Card>
        <div className="relative flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">MBTI Travel</h1>
          <div ref={languageMenuRef} className="relative">
            <button
              type="button"
              aria-label={`Language: ${currentLabel}`}
              aria-haspopup="listbox"
              aria-expanded={isLanguageMenuOpen}
              onClick={() => setIsLanguageMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-slate-700 shadow-lg transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15 15 0 0 1 0 20" />
                <path d="M12 2a15 15 0 0 0 0 20" />
              </svg>
            </button>

            {isLanguageMenuOpen && (
              <div
                role="listbox"
                aria-label="Language"
                className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-lg"
              >
                {languageOptions.map((opt) => {
                  const isActive = opt.value === currentLng
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        localStorage.setItem('lng', opt.value)
                        i18n.changeLanguage(opt.value)
                        setIsLanguageMenuOpen(false)
                      }}
                      className={
                        'flex w-full items-center justify-between px-4 py-3 text-sm transition-colors ' +
                        (isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-slate-900 hover:bg-blue-50')
                      }
                    >
                      <span>{opt.label}</span>
                      {isActive && <span aria-hidden="true">✓</span>}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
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
          {formError && (
            <div className="mb-4 rounded-2xl border-2 border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          {mode === 'login' ? (
            <form className="space-y-4" onSubmit={onSubmitLogin}>
                <div>
                  <label className="text-sm font-medium text-slate-700" htmlFor="loginEmail">
                    {t("loginPage.id")}
                  </label>
                  <input
                    id="loginEmail"
                    type="text"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="mt-2 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                    placeholder="your_id"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700" htmlFor="loginPassword">
                    {t("loginPage.password")}
                  </label>
                  <input
                    id="loginPassword"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="mt-2 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-2xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-lg transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {isSubmitting ? t('loginPage.loginING') : t('loginPage.login')}
                </button>

                {/* <p className="text-xs text-slate-500">
                  데모용 UI입니다. 실제 인증은 연결되어 있지 않습니다.
                </p> */}
            </form>
          ) : (
            <form className="space-y-4" onSubmit={onSubmitSignup}>
                <div>
                  <label className="text-sm font-medium text-slate-700" htmlFor="signupEmail">
                    {t('loginPage.Email')}
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="signupEmail"
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700" htmlFor="signupUsername">
                    {t("loginPage.id")}
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="signupUsername"
                      type="text"
                      required
                      value={signupUsername}
                      onChange={(e) => setSignupUsername(e.target.value)}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                      placeholder={t("loginPage.placeholder.id")}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700" htmlFor="signupPassword">
                    {t("loginPage.password")}
                  </label>
                  <input
                    id="signupPassword"
                    type="password"
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="mt-2 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                    placeholder={t("loginPage.placeholder.password")}
                  />
                </div>

                <div>
                  <label
                    className="text-sm font-medium text-slate-700"
                    htmlFor="signupPasswordConfirm"
                  >
                    {t("loginPage.checkPW")}
                  </label>
                  <input
                    id="signupPasswordConfirm"
                    type="password"
                    required
                    value={signupPasswordConfirm}
                    onChange={(e) => setSignupPasswordConfirm(e.target.value)}
                    className="mt-2 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-500"
                    placeholder={t("loginPage.placeholder.checkPW")}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-2xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-lg transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  {isSubmitting ? t('loginPage.registerING') : t('loginPage.register')}
                </button>

                <p className="text-xs text-slate-500">
                  {t('loginPage.registerMSG')}
                </p>
            </form>
          )}

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-500">{t('loginPage.or')}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onSocialLogin('google')}
              className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-lg transition-colors hover:bg-blue-50"
            >
              Google
            </button>
          </div>
        </div>
      </Card>
    </PageShell>
  )
}
