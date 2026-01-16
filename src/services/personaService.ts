// 파일: src/services/personaService.ts
// 설명: MBTI 응답을 서버에 전송해 페르소나를 분석하는 유틸리티 함수 모음입니다.
import { postPersonaAnalysis } from './api'
import type { Persona, MbtiAnswer } from '../types/all'

/**
 * 사용자의 MBTI 응답을 서버에 전송하여 페르소나 분석을 요청합니다.
 *
 * @param answers - 사용자가 선택한 MBTI 질문에 대한 답변 배열 (0 또는 1).
 * @returns Promise<Persona> - 서버로부터 분석된 페르소나 객체를 반환하는 프로미스.
 */
export async function analyzePersonaAsync(answers: number[]): Promise<Persona> {
  const mappedAnswers: MbtiAnswer[] = answers.map((answer, idx) => ({
    questionId: idx + 1,
    answer: answer ? 1 : 0,
  }))

  return postPersonaAnalysis(mappedAnswers)
}
