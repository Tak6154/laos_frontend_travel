import { jwtDecode } from 'jwt-decode'
import type { AuthCallbackResult } from '../types/all'
import { getRefreshToken, setAuthed, clearAuth, getAuthEmail } from '../storage/authStorage'
import { postRaw } from './api'

function normalizeBase(url: string | undefined): string | undefined {
  const normalized = url?.trim().replace(/\/$/, '')
  return normalized || undefined
}

function getAuthApiBase(): string {
  if (import.meta.env.DEV) return '/api'

  const authBase = normalizeBase(import.meta.env.VITE_API_BASE_URL as string | undefined)
  const apiBase = normalizeBase(import.meta.env.VITE_API_BASE_URL as string | undefined)
  const resolved = authBase ?? apiBase
  if (!resolved) throw new Error('VITE_AUTH_API_URL 또는 VITE_API_BASE_URL이 설정되지 않았습니다.')
  return resolved
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  const base64 = btoa(binary)
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

export function createOAuthState(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return base64UrlEncode(bytes)
}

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
  url.searchParams.set('access_type', 'offline')
  url.searchParams.set('prompt', 'consent')
  return url.toString()
}

export async function exchangeCodeForToken(params: {
  code: string
  redirectUri: string
}): Promise<AuthCallbackResult> {
  const apiBase = getAuthApiBase()
  const payload = { code: params.code }

  const data = await postRaw<Record<string, unknown>>('/oauth/callback/google', payload, { baseOverride: apiBase, skipAuth: true })

  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>

    const accessToken = (typeof d.accessToken === 'string' ? d.accessToken : undefined)
                     ?? (typeof d.access_token === 'string' ? d.access_token : undefined)
    const refreshToken = (typeof d.refreshToken === 'string' ? d.refreshToken : undefined)
                      ?? (typeof d.refresh_token === 'string' ? d.refresh_token : undefined)

    if (!accessToken) {
      throw new Error('accessToken이 응답에 없습니다.')
    }

    let email = 'unknown@oauth.user'
    try {
      const decoded = jwtDecode<{ email?: string; sub?: string }>(accessToken)
      email = decoded.email ?? decoded.sub ?? email
    } catch (e) {
      console.warn('JWT 디코딩 실패:', e)
    }

    const profile = d.profile as Record<string, unknown> | undefined
    const emailFromProfile = typeof profile?.email === 'string' ? profile.email : undefined
    const emailFromData = typeof d.email === 'string' ? d.email : undefined
    email = emailFromProfile ?? emailFromData ?? email

    return {
      profile: { email },
      token: accessToken,
      accessToken,
      refreshToken,
    }
  }

  throw new Error('프로필 정보가 올바르지 않습니다.')
}



// Attempt to restore session on app startup using stored refresh token.
export async function restoreSession(): Promise<boolean> {
  try {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return false
    const apiBase = getAuthApiBase()
    // send refresh token in Authorization header via centralized client
    const data = await postRaw<Record<string, unknown>>('/refreshtoken', {}, {
      baseOverride: apiBase,
      skipAuth: true,
      headers: { Authorization: `Bearer ${refreshToken}` },
    })
    const accessToken = typeof data.accessToken === 'string' ? data.accessToken : (typeof data.access_token === 'string' ? data.access_token : undefined)
    const newRefresh = typeof data.refreshToken === 'string' ? data.refreshToken : (typeof data.refresh_token === 'string' ? data.refresh_token : undefined)

    if (!accessToken) {
      clearAuth()
      return false
    }

    const email = typeof data.email === 'string' ? data.email : getAuthEmail() ?? 'unknown@oauth.user'

    // setAuthed will place accessToken in-memory and refresh token to localStorage
    setAuthed({ email }, accessToken, undefined, newRefresh)
    return true
  } catch (e) {
    clearAuth()
    return false
  }
}
