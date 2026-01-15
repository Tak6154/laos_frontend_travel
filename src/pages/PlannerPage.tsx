// 파일: src/pages/PlannerPage.tsx
// 설명: 사용자의 MBTI 질문을 보여주고 페르소나 분석을 트리거하는 페이지입니다.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getQuestions } from '../questions'
import PageShell from '../components/layout/PageShell'
import ProgressBar from '../components/ui/ProgressBar'
import Spinner from '../components/ui/Spinner'
import SettingsModal from '../components/ui/SettingsModal'
import ChatMessage from '../components/ui/ChatMessage'
import Button from '../components/ui/Button'
import { analyzePersonaAsync } from '../services/personaService'
import { clearAnswers, clearPersona, clearMbtiPersona, setAnswers, setMbtiPersona, setPersona } from '../storage/personaStorage'
import { useTranslation } from 'react-i18next'

type Message = {
  id: string
  role: 'system' | 'user'
  content: string
  options?: string[]
}

// PlannerPage: 사용자에게 MBTI 관련 문항을 순차적으로 제시하고 응답을 모아
// - 모든 답변이 모이면 `analyzePersonaAsync`로 MBTI 기반 페르소나를 미리 생성
// - 생성된 페르소나는 세션에 저장되고 후속 질문 페이지로 라우팅됩니다
// 주요 주의점: 질문 수(totalSteps)와 메시지 흐름(step 관리)에 따른 경계 조건을 신경써야 합니다.

function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}`
}

/**
 * 플래너(질문) 페이지
 * - 사용자에게 MBTI 문항을 제시하고 응답을 수집합니다.
 * - 모든 응답이 완료되면 페르소나 분석을 요청합니다.
 */
export default function PlannerPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const questions = useMemo(() => getQuestions(t), [t])
  const totalSteps =questions.length
  const [step, setStep] = useState(0)
  const [, setAnswersState] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: makeId('sys'),
      role: 'system',
      content: t("plannerPage.welcome"),
    },
    {
      id: makeId('q'),
      role: 'system',
      content:questions[0].title,
      options:questions[0].options,
    },
  ])

  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isLoading])

  useEffect(() => {
    // 새 테스트 시작 시 이전 결과/답변 초기화
    clearPersona()
    clearMbtiPersona()
    clearAnswers()
  }, [])

  const currentQuestion = useMemo(() => {
    if (step >= totalSteps) return null
    return questions[step]
  }, [step, totalSteps, questions])

  const appendNextQuestion = (nextStep: number) => {
    if (nextStep >= totalSteps) return

    const next =questions[nextStep]
    setMessages((prev) => [
      ...prev,
      { id: makeId('q'), role: 'system', content: next.title, options: next.options },
    ])
  }

  const onSelect = (optionIndex: number) => {
    if (!currentQuestion || isLoading) return

    const chosen = currentQuestion.options[optionIndex]

    setMessages((prev) => [
      ...prev,
      { id: makeId('u'), role: 'user', content: chosen },
    ])

    setAnswersState((prev) => {
      const next = [...prev, optionIndex]
      if (next.length === totalSteps) {
        setIsLoading(true)
        void (async () => {
          try {
            // MBTI 답변을 미리 전송해 결과를 받아두고, 후속 프롬프트 단계로 이동
            const persona = await analyzePersonaAsync(next)
            setMbtiPersona(persona)
            setPersona(persona)
          } catch (err) {
            // 실패해도 프롬프트 단계로 진행해 추가 요청을 받아볼 수 있게 유지
            console.error(err)
          } finally {
            setAnswers(next)
            navigate('/planner/question', { replace: true })
          }
        })()
      }
      return next
    })
    const nextStep = step + 1
    setStep(nextStep)

    if (nextStep < totalSteps) {
      window.setTimeout(() => {
        appendNextQuestion(nextStep)
      }, 120)
    }
  }

  const progressCurrent = Math.min(step + 1, totalSteps)
  const percent = totalSteps === 0 ? 0 : Math.round((progressCurrent / totalSteps) * 100)

  return (
    <PageShell>
      <header className="mb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t("plannerPage.title")}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {t("plannerPage.subTitle")}
            </p>
          </div>
          <SettingsModal />
        </div>
        <div className="mt-3">
          <ProgressBar percent={percent} />
        </div>
      </header>

      <main className="space-y-3">
          {messages.map((m) => (
            <ChatMessage key={m.id} role={m.role}>
              <p className="text-sm leading-relaxed">{m.content}</p>
              
              {m.options && !isLoading && step < totalSteps && (
                <div className="mt-3 space-y-2">
                  {m.options.map((label, idx) => (
                    <Button
                      key={label}
                      type="button"
                      onClick={() => onSelect(idx)}
                      variant="outline"
                      fullWidth
                      className="text-left"
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              )}
            </ChatMessage>
          ))}

          {isLoading && (
            <div className="flex">
              <div className="max-w-[85%] rounded-2xl bg-white p-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <Spinner />
                  <p className="text-sm text-slate-700">
                    {t("plannerPage.test.loading")}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
      </main>
    </PageShell>
  )
}
