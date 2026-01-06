import { jwtDecode } from 'jwt-decode'

export type OAuthProvider = 'google'

export type AuthProfile = {
  email: string
  username?: string
}

export type AuthCallbackResult = {
  profile: AuthProfile
  token?: string
  accessToken?: string
  refreshToken?: string
}

function normalizeBase(url: string | undefined): string | undefined {
  const normalized = url?.trim().replace(/\/$/, '')
  return normalized || undefined
}

function getAuthApiBase(): string {
  // dev에서는 Vite proxy(/api)로 우선 전송 (CORS 문제 해결)
  if (import.meta.env.DEV) return '/api'

  const authBase = normalizeBase(import.meta.env.VITE_AUTH_API_URL as string | undefined)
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
  // refresh token이 필요하면 백엔드 정책에 맞게 조정
  url.searchParams.set('access_type', 'offline')
  url.searchParams.set('prompt', 'consent')
  return url.toString()
}

export async function exchangeCodeForToken(params: {
  provider: OAuthProvider
  code: string
  redirectUri: string
}): Promise<AuthCallbackResult> {
  const apiBase = getAuthApiBase()
  
  const payload = { code: params.code }
  console.log('🚀 Sending to backend:', {
    url: `${apiBase}/oauth/callback/google`,
    payload
  })
  
  const res = await fetch(`${apiBase}/oauth/callback/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })


  if (!res.ok) {
    // 일부 백엔드가 EUC-KR 등으로 반환할 때 글자가 깨지는 것을 방지
    const buf = await res.arrayBuffer()
    const utf8Text = new TextDecoder('utf-8').decode(buf)
    const eucKrText = new TextDecoder('euc-kr', { fatal: false }).decode(buf)
    const decoded = utf8Text.includes('�') ? eucKrText : utf8Text

    console.error('❌ Backend error:', {
      status: res.status,
      statusText: res.statusText,
      body: decoded
    })
    throw new Error(`소셜 로그인 처리에 실패했습니다. (${res.status}): ${decoded}`)
  }

  const data = (await res.json()) as unknown
  console.log('✅ Backend response:', data)

  // 백엔드 응답 포맷이 달라도 최소한의 호환을 유지
  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>
    
    const token = typeof d.token === 'string' ? d.token : undefined
    const accessToken = typeof d.accessToken === 'string' ? d.accessToken : undefined
    const refreshToken = typeof d.refreshToken === 'string' ? d.refreshToken : undefined

    // JWT 토큰에서 이메일 추출
    const jwtToken = accessToken ?? token
    let email = 'unknown@oauth.user'
    
    if (jwtToken) {
      try {
        const decoded = jwtDecode<{ email?: string; sub?: string }>(jwtToken)
        email = decoded.email ?? decoded.sub ?? email
      } catch (e) {
        console.warn('JWT 디코딩 실패:', e)
      }
    }

    // 응답에 이메일이 직접 포함되어 있을 경우 우선 사용
    const profile = d.profile as Record<string, unknown> | undefined
    const emailFromProfile = typeof profile?.email === 'string' ? profile.email : undefined
    const emailFromData = typeof d.email === 'string' ? d.email : undefined
    email = emailFromProfile ?? emailFromData ?? email

    return {
      profile: { email },
      token: token ?? accessToken,
      accessToken,
      refreshToken,
    }
  }

  throw new Error('프로필 정보가 올바르지 않습니다.')
}
