import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getQuestions } from '../questions'
import PageShell from '../components/layout/PageShell'
import ProgressBar from '../components/ui/ProgressBar'
import Spinner from '../components/ui/Spinner'
import SettingsModal from '../components/ui/SettingsModal'
import { analyzePersonaAsync } from '../services/personaService'
import { clearAnswers, clearPersona, clearMbtiPersona, setAnswers, setMbtiPersona, setPersona } from '../storage/personaStorage'
import { useTranslation } from 'react-i18next'

type Message = {
  id: string
  role: 'system' | 'user'
  content: string
  options?: string[]
}

function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}`
}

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
          {messages.map((m) => {
            const isSystem = m.role === 'system'
            return (
              <div key={m.id} className={isSystem ? 'flex' : 'flex justify-end'}>
                <div
                  className={
                    'max-w-[85%] rounded-2xl p-4 shadow-lg ' +
                    (isSystem
                      ? 'bg-white text-slate-800'
                      : 'bg-blue-600 text-white')
                  }
                >
                  <p className="text-sm leading-relaxed">{m.content}</p>

                  {m.options && !isLoading && step < totalSteps && (
                    <div className="mt-3 space-y-2">
                      {m.options.map((label, idx) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => onSelect(idx)}
                          className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-left text-slate-900 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}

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
