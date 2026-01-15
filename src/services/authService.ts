// 파일: src/services/authService.ts
// 설명: 인증 관련 유틸리티와 OAuth 토큰 교환/세션 복원 함수를 제공합니다.
// 주요 기능: OAuth state 생성, Google 인가 URL 생성, 인가 코드 -> 토큰 교환, refresh token 기반 세션 복원
import type { AuthCallbackResult } from '../types/all'
import { getRefreshToken, setAuthed, clearAuth } from '../storage/authStorage'
import { postRaw } from './api'

/**
 * 인증 관련 유틸리티 및 서비스 함수 모음
 * * 주요 기능:
 * 1. OAuth State 생성 (CSRF 방지)
 * 2. Google 로그인 URL 생성
 * 3. Authorization Code를 이용한 백엔드 토큰 교환
 * 4. 앱 시작 시 Refresh Token을 이용한 세션 자동 복원
 */

/**
 * Uint8Array를 Base64URL 형식으로 인코딩합니다.
 * 표준 Base64에서 URL에 안전하지 않은 문자(+, /)를 (-, _)로 치환하고 패딩(=)을 제거합니다.
 */
function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  const base64 = btoa(binary)
  // Base64URL 사양에 맞게 치환 (+ -> -, / -> _, = 제거)
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

/**
 * OAuth 요청 시 CSRF 공격을 방지하기 위한 state 값을 생성합니다.
 * 암호화된 랜덤 바이트를 생성하여 예측 불가능한 문자열을 만듭니다.
 */
/**
 * OAuth 요청에서 사용할 CSRF 방지용 state 값을 생성합니다.
 * - 반환값은 URL 안전한 Base64URL 포맷의 임의 문자열입니다.
 * - 호출자는 이 값을 세션/스토리지에 저장하고 콜백에서 검증해야 합니다.
 */
export function createOAuthState(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes) // 보안상 안전한 난수 생성
  return base64UrlEncode(bytes)
}

/**
 * Google OAuth 2.0 인가(Authorize) URL을 생성합니다.
 * 사용자를 이 URL로 리다이렉트하여 로그인을 진행합니다.
 * * @param params.clientId - 구글 클라우드 콘솔에서 발급받은 Client ID
 * @param params.redirectUri - 로그인 후 돌아올 콜백 URI
 * @param params.state - CSRF 방지를 위해 생성한 랜덤 문자열
 * @param params.scope - 요청할 권한 범위 (기본값: openid email profile)
 */
/**
 * Google OAuth 인가(Authorize) URL을 생성합니다.
 * @param params.clientId Google Client ID
 * @param params.redirectUri 인증 완료 후 돌아올 콜백 URI
 * @param params.state CSRF 방지용 state 값
 * @param params.scope 요청할 권한 범위(기본: openid email profile)
 * @returns 완성된 Google 인가 URL 문자열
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
  url.searchParams.set('response_type', 'code') // Authorization Code 방식 사용
  url.searchParams.set('scope', scope)
  url.searchParams.set('state', params.state)
  url.searchParams.set('access_type', 'offline') // Refresh Token을 받기 위해 offline 설정 필수
  url.searchParams.set('prompt', 'consent') // 항상 동의 화면을 노출하여 Refresh Token 발급 보장 (운영 정책에 따라 조절 가능)
  
  return url.toString()
}

/**
 * Google 로그인 후 전달받은 code를 백엔드로 보내 Access/Refresh 토큰으로 교환합니다.
 * * @param params.code - Google로부터 받은 인가 코드
 * @param params.redirectUri - Google 로그인 요청 시 사용했던 리다이렉트 URI (검증용)
 */
/**
 * 인가 코드(code)를 백엔드로 전송하여 Access/Refresh 토큰으로 교환합니다.
 * - 백엔드에서 토큰을 발급/보관하는 방식일 때 사용합니다 (클라이언트는 시크릿을 보관하지 않음).
 * @param params.code Google로부터 받은 인가 코드
 * @param params.redirectUri 로그인 시 사용한 redirect URI (검증용)
 * @returns {accessToken, refreshToken}
 */
export async function exchangeCodeForToken(params: {
  code: string
  redirectUri: string
}): Promise<AuthCallbackResult> {
  // 백엔드의 OAuth 콜백 엔드포인트 호출
  const apiBase = import.meta.env.VITE_API_BASE_URL
  const payload = { code: params.code }

  // 토큰 교환 시점에는 아직 Access Token이 없으므로 skipAuth: true 설정(헤더 안붙임)
  const data = await postRaw<Record<string, unknown>>('/oauth/callback/google', payload, { 
    baseOverride: apiBase, 
    skipAuth: true 
  })

  if (data && typeof data === 'object') {
    const { accessToken, refreshToken } = extractTokens(data as Record<string, unknown>)
    
    if (!accessToken) {
      throw new Error('accessToken이 응답에 없습니다.')
    }

    return { accessToken, refreshToken }
  }

  throw new Error('프로필 정보가 올바르지 않습니다.')
}

/**
 * 앱 시작 시 저장소(LocalStorage 등)에 있는 Refresh Token을 사용하여 세션을 복원합니다.
 * 유효한 Refresh Token이 있다면 새로운 Access Token을 발급받아 로그인 상태를 유지합니다.
 * * @returns {Promise<boolean>} 세션 복원 성공 여부
 */
/**
 * 앱 시작 시 저장된 refresh token을 이용해 세션을 복원합니다.
 * - 성공 시 메모리에 access token을 설정하고 true를 반환합니다.
 * - 실패(토큰 없음/만료/네트워크 오류) 시 false를 반환하고 인증 상태를 초기화합니다.
 */
export async function restoreSession(): Promise<boolean> {
  try {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return false // 저장된 토큰이 없으면 비로그인 상태

    const apiBase = import.meta.env.VITE_API_BASE_URL
    
    // Refresh Token을 Authorization 헤더(Bearer)에 담아 갱신 요청
    // 이 요청 역시 기존 Access Token을 사용하지 않으므로 skipAuth: true 사용
    const data = await postRaw<Record<string, unknown>>('/refreshtoken', {}, {
      baseOverride: apiBase,
      skipAuth: true,
      headers: { Authorization: `Bearer ${refreshToken}` },
    })

    // 응답에서 새 토큰 추출 (Refresh Token Rotation이 적용된 경우 새 Refresh Token도 올 수 있음)
    const { accessToken, refreshToken: newRefresh } = extractTokens(data as Record<string, unknown>)

    if (!accessToken) {
      // 갱신 요청은 성공했으나 토큰이 없는 경우 (비정상 응답)
      clearAuth()
      return false
    }

    // 메모리에 AccessToken 설정, 저장소에 RefreshToken 갱신 (또는 유지)
    setAuthed(accessToken, newRefresh)
    return true

  } catch {
    // 토큰 만료, 네트워크 오류 등으로 갱신 실패 시 로그아웃 처리
    clearAuth()
    return false
  }
}

/**
 * API 응답 객체에서 accessToken과 refreshToken을 안전하게 추출하는 헬퍼 함수
 */
/**
 * API 응답 객체에서 accessToken과 refreshToken을 안전하게 추출합니다.
 * - 입력은 런타임에서 불특정한 형식일 수 있으므로 타입 검사를 수행합니다.
 */
function extractTokens(data: Record<string, unknown>): { accessToken?: string; refreshToken?: string } {
  const accessToken = typeof data.accessToken === 'string' ? data.accessToken : undefined
  const refreshToken = typeof data.refreshToken === 'string' ? data.refreshToken : undefined
  return { accessToken, refreshToken }
}