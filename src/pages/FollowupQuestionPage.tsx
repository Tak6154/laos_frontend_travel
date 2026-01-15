import type { FormEvent } from 'react'// 파일: src/pages/FollowupQuestionPage.tsx
// 설명: 추가 질문을 받아 사용자 입력을 처리하는 페이지입니다.
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageShell from '../components/layout/PageShell'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'
import SettingsModal from '../components/ui/SettingsModal'
import { postQuestion } from '../services/api'
import { getAnswers, getMbtiPersona, setPersona } from '../storage/personaStorage'
import type { Persona } from '../types/all'
import { useTranslation } from 'react-i18next'

// FollowupQuestionPage: 사용자가 자연어로 추가 요청(후속 질문)을 입력하면
// - `/question` 엔드포인트에 프롬프트를 보내고 응답(content)에 포함된 JSON 문자열을 파싱하여
//   추천(Persona) 객체를 구성합니다.
// - 응답 형식에 대한 강한 가정(snake_case keys, content에 JSON 문자열 포함)이 있으므로
//   백엔드 응답 스키마가 달라지면 `normalizeQuestionResponse`를 수정해야 합니다.

function normalizeQuestionResponse(data: unknown): Persona {
  // 1. 최상위 데이터가 객체이며, 'content' 속성이 문자열인지 엄격하게 검증
  if (
    !data || 
    typeof data !== 'object' || 
    !('content' in data) || 
    typeof (data as Record<string, unknown>).content !== 'string'
  ) {
    throw new Error('API 응답 형식이 올바르지 않습니다. ({ "content": "..." } 형식이 필요합니다.)')
  }

  const contentString = (data as Record<string, unknown>).content as string
  let items: unknown[]

  // 2. content 내부의 문자열을 JSON 파싱
  try {
    items = JSON.parse(contentString)
  } catch {
    throw new Error('content 내부의 JSON 문자열을 파싱할 수 없습니다.')
  }

  // 3. 파싱 결과가 배열인지 확인
  if (!Array.isArray(items)) {
    throw new Error('content 파싱 결과가 배열 형식이 아닙니다.')
  }

  // 4. 내부 데이터 매핑 (snake_case 키값인 travel_destination, recommend_reason 만 처리)
  const recommendations = items.map((item, idx) => {
    const obj = (item as Record<string, unknown>) ?? {}

    // 다른 키(camelCase 등) 검사 로직을 제거하고 지정된 키만 확인
    const destination = typeof obj.travel_destination === 'string' ? obj.travel_destination : ''
    const reason = typeof obj.recommend_reason === 'string' ? obj.recommend_reason : ''

    // 제목이 비어있을 경우 예외 처리
    const title = destination || `추천 ${idx + 1}`

    return {
      id: `${idx + 1}-${title}`.replace(/\s+/g, '-'),
      rank: String(idx + 1),
      title,
      reason,
    }
  })

  return {
    keyword: '추천 결과',
    tags: [],
    description: '아래 추천 여행지를 확인하세요.',
    recommendations,
  }
}

export default function FollowupQuestionPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate()
  const [answers] = useState<number[] | null>(() => getAnswers())
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!answers || answers.length === 0) {
      navigate('/planner', { replace: true })
    }
  }, [answers, navigate])

  const runAnalysis = async (value: string) => {
    if (!answers || loading) return
    setLoading(true)
    setError(null)

    try {
      const prompt = value.trim()

      // 질문 등록 엔드포인트로 자연어 전달 (필수 토큰 자동 포함)
      const response = await postQuestion({ prompt, lang: i18n.language })
      const persona = normalizeQuestionResponse(response)

      // MBTI 기반 정보는 유지하고, 추천/여행지 응답을 병합해 저장
      const mbtiPersona = getMbtiPersona()
      const merged = mbtiPersona
        ? {
            ...mbtiPersona,
            // 추천 응답이 가진 필드는 우선 적용 (특히 recommendations)
            ...persona,
            keyword: mbtiPersona.keyword,
            description: mbtiPersona.description,
            tags: mbtiPersona.tags,
          }
        : persona

      // 2) 성공 시 결과 저장 후 이동
      setPersona(merged)
      navigate('/result', { replace: true })
    } catch (e) {
      const msg = e instanceof Error ? e.message : '추천 생성에 실패했습니다.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    runAnalysis(prompt)
  }

  return (
    <PageShell outerClassName="py-10">
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t("questionPage.title")}</h1>
            <p className="mt-2 text-sm text-slate-600">
              {t("questionPage.subTitle")}
            </p>
          </div>
          <SettingsModal />
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <div className="text-sm font-medium text-slate-800">{t("questionPage.textBox")}</div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              rows={5}
              placeholder={t("questionPage.placeholder")}
              disabled={loading}
            />
            <p className="text-xs text-slate-500">{t("questionPage.hint")}</p>
          </label>

          {error && <p className="text-sm text-red-700">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading && <Spinner />}
              {t("questionPage.submit")}
            </button>
            <button
              type="button"
              onClick={() => runAnalysis('')}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {t("questionPage.skip")}
            </button>
          </div>
        </form>
      </Card>
    </PageShell>
  )
}
