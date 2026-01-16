// 파일: src/storage/authStorage.ts
// 설명: 인증 토큰(Access Token, Refresh Token)을 관리하는 모듈입니다.
// - Access Token: XSS 공격의 영향을 최소화하기 위해 메모리에만 저장됩니다. (페이지 새로고침 시 소멸)
// - Refresh Token: 세션 유지를 위해 localStorage에 저장됩니다. (더 높은 보안을 위해선 Secure, HttpOnly 쿠키 사용을 고려할 수 있습니다.)
import { STORAGE_KEYS } from './keys'

let inMemoryAccessToken: string | null = null

/**
 * 사용자의 현재 인증 상태를 확인합니다.
 * @returns {boolean} 메모리에 Access Token이 존재하면 true, 그렇지 않으면 false를 반환합니다.
 */
export function isAuthed(): boolean {
  return Boolean(getAuthToken())
}

/**
 * 인증 정보를 설정합니다.
 * @param {string | null} [accessToken] - 메모리에 저장할 Access Token.
 * @param {string | null} [refreshToken] - localStorage에 저장할 Refresh Token.
 */
export function setAuthed(accessToken?: string | null, refreshToken?: string | null): void {
  if (accessToken) {
    inMemoryAccessToken = accessToken
  }
  if (refreshToken) {
    localStorage.setItem(STORAGE_KEYS.refreshToken, refreshToken)
  }
}

/**
 * 메모리에 저장된 Access Token을 반환합니다.
 * @returns {string | null} 저장된 Access Token 또는 null.
 */
export function getAuthToken(): string | null {
  return inMemoryAccessToken
}

/**
 * 메모리의 Access Token을 설정하거나 초기화합니다.
 * @param {string | null} [token] - 새로 설정할 Access Token.
 */
export function setAuthToken(token?: string | null) {
  inMemoryAccessToken = token ?? null
}

/**
 * localStorage에 저장된 Refresh Token을 반환합니다.
 * @returns {string | null} 저장된 Refresh Token 또는 null.
 */
export function getRefreshToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.refreshToken)
}

/**
 * 모든 인증 정보를 초기화합니다 (로그아웃 시 사용).
 */
export function clearAuth() {
  inMemoryAccessToken = null
  localStorage.removeItem(STORAGE_KEYS.refreshToken)
}
