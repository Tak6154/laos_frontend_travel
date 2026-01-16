// 파일: src/storage/personaStorage.ts
// 설명: 페르소나 관련 데이터(MBTI 결과, 추천) 및 사용자의 답변을 `sessionStorage`에 관리하는 헬퍼 함수들을 제공합니다.
//       모든 함수는 JSON 직렬화/역직렬화를 안전하게 처리하며, 파싱 오류 발생 시 null을 반환하여 안정성을 보장합니다.
import { STORAGE_KEYS } from './keys'
import { writeJson } from './storage'
import type { Persona } from '../types/all'

// Persona storage helpers
// - 세션 범위(sessionStorage)에 MBTI/추천 데이터와 임시 답변을 저장합니다.
// - 저장/복원 시 JSON 직렬화/역직렬화를 수행하며, 파싱 실패는 null을 반환하도록 안전하게 처리합니다.
// - `getMbtiPersona`는 저장된 객체가 최소한 `keyword` 필드를 포함하는지 확인하여
//   MBTI 기반 데이터인지 판별합니다.

export function getPersona(): Persona | null {
  const raw = sessionStorage.getItem(STORAGE_KEYS.persona)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Persona
  } catch {
    return null
  }
}

export function setPersona(persona: Persona) {
  writeJson(sessionStorage, STORAGE_KEYS.persona, persona)
}

export function getMbtiPersona(): Persona | null {
  const raw = sessionStorage.getItem(STORAGE_KEYS.mbtiPersona)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object' && 'keyword' in (parsed as Record<string, unknown>)) {
      return parsed as Persona
    }
    return null
  } catch {
    return null
  }
}

export function setMbtiPersona(persona: Persona) {
  writeJson(sessionStorage, STORAGE_KEYS.mbtiPersona, persona)
}

export function clearPersona() {
  sessionStorage.removeItem(STORAGE_KEYS.persona)
}

export function clearMbtiPersona() {
  sessionStorage.removeItem(STORAGE_KEYS.mbtiPersona)
}

export function setAnswers(answers: number[]) {
  writeJson(sessionStorage, STORAGE_KEYS.answers, answers)
}

export function getAnswers(): number[] | null {
  const raw = sessionStorage.getItem(STORAGE_KEYS.answers)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as number[]) : null
  } catch {
    return null
  }
}

export function clearAnswers() {
  sessionStorage.removeItem(STORAGE_KEYS.answers)
}
