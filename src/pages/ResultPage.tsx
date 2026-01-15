// 파일: src/pages/ResultPage.tsx
// 설명: 분석된 페르소나 결과를 보여주는 페이지입니다.
import { useMemo } from 'react'
import { Link, Navigate } from 'react-router-dom'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import SettingsModal from '../components/ui/SettingsModal'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { getMbtiPersona, getPersona } from '../storage/personaStorage'
import { useTranslation } from 'react-i18next'


export default function ResultPage() {
  // ResultPage: 세션에 저장된 `persona`/`mbtiPersona`를 렌더링합니다.
  // - `persona`가 없으면 플래너로 리다이렉트합니다.
  // - 추천 항목(recommendations)이 있으면 목록으로 표시합니다.
  const { t } = useTranslation();
  const persona = useMemo(() => getPersona(), [])
  const mbtiPersona = useMemo(() => getMbtiPersona(), [])
  const mbtiKeyword = mbtiPersona?.keyword ?? persona?.keyword ?? ''
  const hasRecommendations = Boolean(persona?.recommendations?.length)

  if (!persona) {
    return <Navigate to="/planner" replace />
  }

  return (
    <PageShell>
      <div className="space-y-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{t("resultPage.title")}</h1>
              <p className="mt-1 text-sm text-slate-600">
                {t("resultPage.subTitle")}
              </p>
            </div>
            <SettingsModal />
          </div>
          <div className="mt-4">
            <Link to="/planner">
              <Button variant="outline" size="sm">
                {t("resultPage.reSearch")}
              </Button>
            </Link>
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
              <Badge key={tag} variant="primary">
                {tag}
              </Badge>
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
