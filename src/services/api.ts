import axios, { AxiosHeaders, type AxiosInstance, type AxiosRequestHeaders } from 'axios'
import type { Persona } from '../types/persona'
import type { AuthResponse, OAuthTokenResponse, MbtiAnswer } from '../types/api'
// import { jwtDecode } from 'jwt-decode' //jwt 디코드 라이브러리
import { getAuthToken, getRefreshToken, setAuthed, getAuthEmail, clearAuth } from '../storage/authStorage'

type ApiInit = {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  token?: string | null
  skipAuth?: boolean
  signal?: AbortSignal
  baseOverride?: string
  headers?: Record<string, string>
}

function normalizeBase(url: string | undefined): string | undefined {
  if (!url) return undefined
  const trimmed = url.trim()
  if (!trimmed) return undefined
  return trimmed.replace(/\/$/, '')
}

function ensureApiBase(): string {
  // dev에서는 기본적으로 프록시(/api)로 우선 보내고, 필요 시 VITE_API_BASE_URL_FORCE_REMOTE=true 로 원격 사용
  const useRemote = String(import.meta.env.VITE_API_BASE_URL_FORCE_REMOTE ?? '').toLowerCase() === 'true'
  const base = import.meta.env.DEV && !useRemote
    ? '/api'
    : normalizeBase(import.meta.env.VITE_API_BASE_URL as string | undefined)

  if (!base) throw new Error('VITE_API_BASE_URL이 설정되지 않았습니다.')
  return base
}

function createClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
  })

  // Response interceptor: 401 에러 시 refresh token으로 access token 갱신
  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config

      // skipAuth 플래그가 있거나 로그인/회원가입/토큰갱신 요청은 인터셉터 제외
      const skipRefresh = originalRequest.skipAuth || 
                        originalRequest.url?.includes('/login') ||
                        originalRequest.url?.includes('/register') ||
                        originalRequest.url?.includes('/refreshtoken')

      // 401 에러이고, 재시도하지 않은 요청이며, refresh 대상인 경우
      if (error.response?.status === 401 && !originalRequest._retry && !skipRefresh) {
        originalRequest._retry = true

        try {
          const refreshToken = getRefreshToken()
          if (!refreshToken) {
            // refresh token이 없으면 로그아웃 처리
            clearAuth()
            window.location.href = '/login'
            return Promise.reject(error)
          }

          // refresh token으로 새로운 access token 요청
          const response = await axios.post<{ accessToken: string; refreshToken?: string }>(
            `${baseURL}/refreshtoken`,
            {},
            {
              headers: {
                Authorization: `Bearer ${refreshToken}`,
              },
            }
          )

          const { accessToken, refreshToken: newRefreshToken } = response.data

          // 새로운 토큰 저장
          const email = getAuthEmail()
          if (email) {
            setAuthed(
              { email },
              accessToken,
              undefined,
              newRefreshToken || refreshToken
            )
          }

          // 원래 요청 재시도
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return client(originalRequest)
        } catch (refreshError) {
          // refresh token도 만료된 경우 로그아웃 처리
          clearAuth()
          window.location.href = '/login'
          return Promise.reject(refreshError)
        }
      }

      return Promise.reject(error)
    }
  )

  return client
}

function getClient(baseOverride?: string): AxiosInstance {
  const base = baseOverride ?? ensureApiBase()
  return createClient(base)
}

async function apiRequest<T>(path: string, init: ApiInit = {}): Promise<T> {
  const { baseOverride, skipAuth, method = 'GET', body, signal } = init
  const client = getClient(baseOverride)

  const headers: AxiosRequestHeaders = new AxiosHeaders({ 'Content-Type': 'application/json', ...(init.headers ?? {}) })
  if (!skipAuth) {
    const token = init.token ?? getAuthToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  try {
    const res = await client.request<T>({
      url: path,
      method,
      data: body,
      signal,
      headers,
      skipAuth, // skipAuth 플래그를 config에 전달하여 interceptor에서 사용
    } as any)
    return res.data
  } catch (err) {
    throw err
    // if (axios.isAxiosError(err)) {
    //   const message =
    //     typeof err.response?.data === 'object' && err.response?.data !== null && 'message' in (err.response?.data as object)
    //       ? String((err.response?.data as { message?: unknown }).message)
    //       : err.message || 'API 요청에 실패했습니다.'
    //   throw new Error(message)
    // }
    // throw err instanceof Error ? err : new Error('API 요청에 실패했습니다.')
  }
}

export async function postPersonaAnalysis(answers: MbtiAnswer[]): Promise<Persona> {
  const useRemote = String(import.meta.env.VITE_API_BASE_URL_FORCE_REMOTE ?? '').toLowerCase() === 'true'
  const personaBase = import.meta.env.DEV && !useRemote
    ? '/api'
    : normalizeBase(import.meta.env.VITE_API_BASE_URL as string | undefined) ??
      normalizeBase(import.meta.env.VITE_PERSONA_API_URL as string | undefined)

  if (!personaBase) {
    throw new Error('VITE_API_BASE_URL 또는 VITE_PERSONA_API_URL이 필요합니다.')
  }

  // MBTI 테스트 백엔드에 답변과 선택적 자연어 조건을 전송
  return apiRequest<Persona>('/mbti/test', {
    method: 'POST',
    body: { answers },
    // MBTI 테스트는 인증이 필요하므로 기본 토큰 전송
    skipAuth: false,
    baseOverride: personaBase,
  })
}

export async function postQuestion(payload: { prompt: string, lang: string }): Promise<unknown> {
  // 질문 등록 엔드포인트로 자연어 요청을 보냄 (응답 포맷이 유동적이라 unknown 처리)
  return apiRequest<unknown>('/question', {
    method: 'POST',
    body: payload,
  })
}

export async function postRegister(payload: {
  localId: string
  password: string
  nickname: string
  email: string
  // 'email-code': string
}): Promise<AuthResponse> {
  // 회원가입 요청을 백엔드로 위임한다. 백엔드 미구현 시 에러만 반환됨.
  return apiRequest<AuthResponse>('/register', { method: 'POST', body: payload, skipAuth: true })
}

export async function postLogin(payload: {
    localId: string; 
    password: string 
}): Promise<AuthResponse> {
  // 로컬(이메일/비번) 로그인 엔드포인트
  return apiRequest<AuthResponse>('/login', { method: 'POST', body: payload, skipAuth: true })
}

export async function postGoogleOAuthCallback(code: string): Promise<OAuthTokenResponse> {
  // 소셜 연동/콜백: Authorization 헤더는 AccessToken(Bearer) 용도로 유지하고, 인가 코드는 body로 보낸다.
  const base = normalizeBase(import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ensureApiBase()
  return apiRequest<OAuthTokenResponse>('/oauth/callback/google', {
    method: 'POST',
    body: { code },
    skipAuth: false,
    baseOverride: base,
  })
}

export async function logout(): Promise<void> {
//로그아웃
  await apiRequest<void>(`/logout`, { method: 'POST' })

}
export async function deletedAccount(): Promise<void> {
  // 회원탈퇴
  await apiRequest<void>('/delete/user', { method: 'DELETE' })
}