import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import { clearAnswers, clearMbtiPersona, clearPersona, getMbtiPersona, getPersona } from '../storage/personaStorage'
import { clearAuth } from '../storage/authStorage'
import { logout } from '../services/api'
import { IoIosLogOut } from "react-icons/io"; //로그아웃 아이콘
import { FaSpinner } from "react-icons/fa"; //로딩 아이콘
import { useTranslation } from 'react-i18next'


export default function ResultPage() {
  const { t } = useTranslation();
  const persona = useMemo(() => getPersona(), [])
  const mbtiPersona = useMemo(() => getMbtiPersona(), [])
  const mbtiKeyword = mbtiPersona?.keyword ?? persona?.keyword ?? ''
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const hasRecommendations = Boolean(persona?.recommendations?.length)

  if (!persona) {
    return <Navigate to="/planner" replace />
  }

  return (
    <PageShell>
      <div className="space-y-4">
        <Card>
          <h1 className="text-2xl font-bold text-slate-900">{t("resultPage.title")}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {t("resultPage.subTitle")}
          </p>
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <Link
                to="/planner"
                className="inline-flex rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50"
              >
                {t("resultPage.reSearch")}
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setLogoutError(null)
                  setLogoutLoading(true)
                  try {
                    await logout()
                  } catch (e) {
                    const msg = e instanceof Error ? e.message : '로그아웃에 실패했습니다.'
                    setLogoutError(msg)
                    setLogoutLoading(false)
                    return
                  }

                  clearAuth()
                  clearPersona()
                  clearMbtiPersona()
                  clearAnswers()
                  setLogoutLoading(false)
                  window.location.href = '/login'
                }}
                disabled={logoutLoading}
                className="inline-flex rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {logoutLoading ? 
                <FaSpinner className="w-6 h-6 text-gray-600 animate-spin" />
                : <IoIosLogOut className="w-6 h-6 text-gray-600 "/>}
              </button>
            </div>
            {logoutError && <p className="mt-2 text-sm text-red-700">{logoutError}</p>}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">
            {mbtiKeyword ? (
              <p className="mt-1 text-sm text-slate-700">
                {t("resultPage.mbti", { mbti: mbtiKeyword })}
              </p>
            ) : (
              <p className="mt-1 text-sm text-red-700">MBTI 정보를 불러올 수 없습니다.</p>
            )}

          </h2>
          <p className="mt-3 text-slate-700">{mbtiPersona?.description ?? persona.description ?? ''}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(mbtiPersona?.tags ?? persona.tags ?? []).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700"
              >
                {tag}
              </span>
            ))}
          </div>
        </Card>
        {hasRecommendations ? (
          <Card>
            <h3 className="text-lg font-semibold text-slate-900">{t("resultPage.resultTitle")}</h3>
            <p className="mt-1 text-sm text-slate-600">{t("resultPage.resultSubTitle")}</p>

            <div className="mt-4 space-y-3">
              {persona.recommendations?.length ? (
                persona.recommendations.map((item) => (
                  <div key={item.id} className="rounded-2xl border-2 border-slate-200 p-4">
                    <p className="text-base font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-700">{item.reason}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-600">추천 결과가 없습니다.</p>
              )}
            </div>
          </Card>
        ) : null}
      </div>
    </PageShell>
  )
}
