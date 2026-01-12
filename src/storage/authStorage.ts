import { STORAGE_KEYS } from './keys'
import type { AuthProfile } from '../types'

// In-memory storage for access token (cleared on page reload)
let inMemoryAccessToken: string | null = null

export function isAuthed(): boolean {
  return Boolean(getAuthToken())
}

export function setAuthed(
  profile: AuthProfile,
  accessToken?: string,
  userNum?: string | number,
  refreshToken?: string,
) {
  sessionStorage.setItem(STORAGE_KEYS.email, profile.email.trim())
  if (accessToken) {
    inMemoryAccessToken = accessToken
  }
  if (refreshToken) {
    localStorage.setItem(STORAGE_KEYS.refresh_token, refreshToken)
  }
  if (userNum !== undefined && userNum !== null) {
    sessionStorage.setItem(STORAGE_KEYS.user_num, String(userNum))
  }
}

export function getAuthToken(): string | null {
  return inMemoryAccessToken
}

export function setAuthToken(token?: string | null) {
  inMemoryAccessToken = token ?? null
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.refresh_token)
}

export function getAuthUserNum(): string | null {
  return sessionStorage.getItem(STORAGE_KEYS.user_num)
}

// export function getUserNumFromToken(): string | null {
//   const token = getAuthToken()
//   const decoded = token ? jwtDecode<{ userNum?: string }>(token) : null // JWT 디코딩
//   return decoded?.userNum ?? null

// }

export function getAuthEmail(): string | null {
  return sessionStorage.getItem(STORAGE_KEYS.email)
}

export function clearAuth() { //로그아웃
  sessionStorage.removeItem(STORAGE_KEYS.email)
  sessionStorage.removeItem(STORAGE_KEYS.user_num)
  inMemoryAccessToken = null
  localStorage.removeItem(STORAGE_KEYS.refresh_token)
}
