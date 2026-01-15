import { STORAGE_KEYS } from './keys'


// 인증 토큰 저장소
// - access token은 메모리(inMemoryAccessToken)에만 보관합니다 (페이지 새로고침 시 소멸).
// - refresh token은 장기 보관을 위해 localStorage에 저장합니다.
// 이유: XSS 공격으로부터 refresh token 보호를 위해 더 안전한 보관 전략을 사용할 수 있으나,
// 현재 구현은 간단한 로컬 스토리지 사용입니다. 필요 시 Secure cookie 기반으로 변경 고려.
let inMemoryAccessToken: string | null = null

/**
 * 현재 인증 상태를 반환합니다.
 * @returns true if access token exists in memory
 */
export function isAuthed(): boolean {
  return Boolean(getAuthToken())
}

/**
 * 인증 정보를 설정합니다.
 * @param accessToken 메모리에 보관할 단기 access token
 * @param refreshToken 로컬 스토리지에 저장할 refresh token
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
 * 메모리에 보관된 access token을 반환합니다.
 */
export function getAuthToken(): string | null {
  return inMemoryAccessToken
}

/**
 * 메모리의 access token을 설정/초기화합니다.
 */
export function setAuthToken(token?: string | null) {
  inMemoryAccessToken = token ?? null
}

/**
 * 로컬 스토리지에 보관된 refresh token을 반환합니다.
 */
export function getRefreshToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.refreshToken)
}

/**
 * 인증 정보를 초기화합니다 (로그아웃).
 */
export function clearAuth() { // 로그아웃: 메모리 토큰 제거 및 refresh token 삭제
  inMemoryAccessToken = null
  localStorage.removeItem(STORAGE_KEYS.refreshToken)
}
