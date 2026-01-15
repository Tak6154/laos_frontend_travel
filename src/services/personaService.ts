// 파일: src/services/personaService.ts
// 설명: MBTI 응답을 서버에 전송해 페르소나를 분석하는 유틸리티 함수 모음입니다.
import { postPersonaAnalysis } from './api'
import type { Persona, MbtiAnswer } from '../types/all'

/**
 * 숫자형 응답 배열을 서버용 `MbtiAnswer[]`로 매핑하고 페르소나 분석을 요청합니다.
 * @param answers 0 또는 1로 표현된 응답 배열
 * @returns Promise<Persona>
 */
export async function analyzePersonaAsync(answers: number[]): Promise<Persona> {
  const mappedAnswers: MbtiAnswer[] = answers.map((answer, idx) => ({
    questionId: idx + 1,
    answer: answer ? 1 : 0,
  }))

  return postPersonaAnalysis(mappedAnswers)
}
