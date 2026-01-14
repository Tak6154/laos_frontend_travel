import { STORAGE_KEYS } from './keys'
import type { AuthResponse } from '../types/all'

// In-memory storage for access token (cleared on page reload)
let inMemoryAccessToken: string | null = null

export function isAuthed(): boolean {
  return Boolean(getAuthToken())
}

export function setAuthed( data: AuthResponse) {
  if (data.accessToken) {
    inMemoryAccessToken = data.accessToken
  }
  if (data.refreshToken) {
    localStorage.setItem(STORAGE_KEYS.refresh_token, data.refreshToken)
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

export function clearAuth() { //로그아웃
  inMemoryAccessToken = null
  localStorage.removeItem(STORAGE_KEYS.refresh_token)
}
