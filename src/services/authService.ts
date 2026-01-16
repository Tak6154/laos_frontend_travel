// 파일: src/services/authService.ts
// 설명: 인증 관련 유틸리티와 OAuth 토큰 교환/세션 복원 함수를 제공합니다.
import type { AuthCallbackResult } from '../types/all'
import { getRefreshToken, setAuthed, clearAuth } from '../storage/authStorage'
import { postRaw } from './api'

/**
 * Uint8Array를 URL-safe한 Base64 문자열로 인코딩합니다.
 * @param bytes 인코딩할 Uint8Array
 * @returns Base64URL로 인코딩된 문자열
 */
function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  const base64 = btoa(binary)
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

/**
 * OAuth 2.0의 CSRF 공격 방지를 위한 'state' 파라미터를 생성합니다.
 * @returns 암호학적으로 안전한 랜덤 문자열
 */
export function createOAuthState(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes) // 보안상 안전한 난수 생성
  return base64UrlEncode(bytes)
}

/**
 * Google OAuth 2.0 인가(Authorization) URL을 생성합니다.
 * @param params.clientId Google Cloud에서 발급받은 클라이언트 ID
 * @param params.redirectUri 인증 후 리디렉션될 URI
 * @param params.state CSRF 방지를 위한 상태 값
 * @param params.scope 요청할 권한 범위 (기본값: 'openid email profile')
 * @returns 생성된 Google 인가 URL
 */
export function buildGoogleAuthorizeUrl(params: {
  clientId: string
  redirectUri: string
  state: string
  scope?: string
}): string {
  const scope = params.scope ?? 'openid email profile'
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  
  url.searchParams.set('client_id', params.clientId)
  url.searchParams.set('redirect_uri', params.redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', scope)
  url.searchParams.set('state', params.state)
  // 'access_type: offline'은 리프레시 토큰을 요청하기 위해 필요합니다.
  url.searchParams.set('access_type', 'offline')
  // 'prompt: consent'는 사용자가 매번 동의하도록 하여, 리프레시 토큰 재발급을 보장합니다.
  url.searchParams.set('prompt', 'consent')
  
  return url.toString()
}

/**
 * 백엔드를 통해 인가 코드를 액세스 토큰으로 교환합니다.
 * @param params.code Google로부터 받은 인가 코드
 * @param params.redirectUri OAuth 요청 시 사용했던 리디렉션 URI
 * @returns Promise<AuthCallbackResult> 액세스 토큰과 리프레시 토큰을 포함한 객체
 */
export async function exchangeCodeForToken(params: {
  code: string
  redirectUri: string
}): Promise<AuthCallbackResult> {
  const apiBase = import.meta.env.VITE_API_BASE_URL
  const payload = { code: params.code }

  const data = await postRaw<Record<string, unknown>>('/oauth/callback/google', payload, { 
    baseOverride: apiBase, 
    skipAuth: true 
  })

  if (data && typeof data === 'object') {
    const { accessToken, refreshToken } = extractTokens(data)
    
    if (!accessToken) {
      throw new Error('응답에서 accessToken을 찾을 수 없습니다.')
    }

    return { accessToken, refreshToken }
  }

  throw new Error('프로필 정보가 올바르지 않습니다.')
}

/**
 * 리프레시 토큰을 사용해 세션을 복원합니다.
 * @returns Promise<boolean> 세션 복원 성공 여부
 */
export async function restoreSession(): Promise<boolean> {
  try {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return false

    const apiBase = import.meta.env.VITE_API_BASE_URL
    
    const data = await postRaw<Record<string, unknown>>('/refreshtoken', {}, {
      baseOverride: apiBase,
      skipAuth: true,
      headers: { Authorization: `Bearer ${refreshToken}` },
    })

    const { accessToken, refreshToken: newRefresh } = extractTokens(data)

    if (!accessToken) {
      clearAuth()
      return false
    }

    setAuthed(accessToken, newRefresh)
    return true

  } catch {
    clearAuth()
    return false
  }
}

/**
 * API 응답 객체에서 토큰을 안전하게 추출합니다.
 * @param data API 응답 데이터
 * @returns accessToken과 refreshToken을 포함한 객체
 */
function extractTokens(data: Record<string, unknown>): { accessToken?: string; refreshToken?: string } {
  const accessToken = typeof data.accessToken === 'string' ? data.accessToken : undefined
  const refreshToken = typeof data.refreshToken === 'string' ? data.refreshToken : undefined
  return { accessToken, refreshToken }
}