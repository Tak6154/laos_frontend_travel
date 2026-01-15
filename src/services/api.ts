// 파일: src/services/api.ts
// 설명: axios 기반의 API 클라이언트 유틸리티입니다.
// - axios 인스턴스 캐시, 자동 토큰 갱신(interceptor), 요청 래퍼(apiRequest)를 제공합니다.
import axios, { AxiosHeaders, type AxiosInstance, type AxiosRequestHeaders } from 'axios'
import type { Persona, AuthResponse, OAuthTokenResponse, MbtiAnswer } from '../types/all'
import { getAuthToken, getRefreshToken, setAuthed, clearAuth } from '../storage/authStorage'

// API 클라이언트 설명:
// - axios 인스턴스를 캐시하여 재사용합니다.
// - 응답 인터셉터에서 401 응답을 감지하면 저장된 refresh token으로 access token을 갱신하고
//   원래 요청을 재시도합니다. (중복 갱신 요청은 `refreshPromise`로 직렬화)
// - 요청 구성에 `skipAuth: true`를 설정하면 인터셉터의 자동 재시도/토큰 첨부 대상에서 제외됩니다.
// 주의점:
// - OAuth 콜백(/oauth/callback/*)이나 /login, /register, /refreshtoken 같은 엔드포인트는
//   보통 Authorization 헤더 없이 호출되어야 하므로 `skipAuth` 설정을 검토해야 합니다.


type ApiInit = {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  token?: string | null
  skipAuth?: boolean
  signal?: AbortSignal
  baseOverride?: string
  headers?: Record<string, string>
}

// Client caching to avoid recreating axios instances
const clientCache = new Map<string, AxiosInstance>()

function createClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
  })
  // Response interceptor: 401 에러 시 refresh token으로 access token 갱신
  // 중복 refresh 요청을 직렬화하기 위해 단일 refreshPromise를 사용
  let refreshPromise: Promise<string | null> | null = null

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      // Axios의 요청 구성 타입을 확장한 타입을 사용하여 타입 호환성 문제를 해결합니다.
      type OriginalRequest = import('axios').AxiosRequestConfig & { skipAuth?: boolean; _retry?: boolean }
      const originalRequest = error.config as OriginalRequest

      // skipAuth 플래그가 있거나 로그인/회원가입/토큰갱신 요청은 인터셉터 제외
      const skipRefresh = originalRequest.skipAuth ||
        (originalRequest.url && originalRequest.url.toString().includes('/login')) ||
        (originalRequest.url && originalRequest.url.toString().includes('/register')) ||
        (originalRequest.url && originalRequest.url.toString().includes('/refreshtoken'))

      // 401 에러이고, 재시도하지 않은 요청이며, refresh 대상인 경우
      if (error.response?.status === 401 && !originalRequest._retry && !skipRefresh) {
        originalRequest._retry = true

        try {
          if (!refreshPromise) {
            refreshPromise = (async () => {
              const refreshToken = getRefreshToken()
              if (!refreshToken) {
                throw new Error('no_refreshtoken')
              }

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

              // Persist new tokens
              setAuthed(accessToken, newRefreshToken || refreshToken)
              return accessToken ?? null
            })().catch((e: unknown) => {
              // refresh 실패 시 인증 초기화 및 리다이렉트
              clearAuth()
              window.location.href = '/login'
              throw e
            }).finally(() => {
              refreshPromise = null
            })
          }

          const accessToken = await refreshPromise
          if (!accessToken) return Promise.reject(error)

          originalRequest.headers = originalRequest.headers || {}
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return client(originalRequest)
        } catch (refreshError) {
          return Promise.reject(refreshError)
        }
      }

      return Promise.reject(error)
    }
  )

  return client
}

function getClient(baseOverride?: string): AxiosInstance {
  const base = baseOverride ?? (import.meta.env.VITE_API_BASE_URL || '/api');
  if (!clientCache.has(base)) {
    clientCache.set(base, createClient(base))
  }
  return clientCache.get(base)!
}

/**
 * HTTP 요청 래퍼: 공통 헤더/토큰 첨부, 에러 메시지 표준화, 응답 제네릭 타입을 제공합니다.
 * @template T 기대하는 응답 데이터 타입
 * @param path 요청 경로(기본 baseURL을 사용)
 * @param init 요청 옵션 (method, body, headers 등)
 * @returns Promise<T>
 */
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
      const response = await client.request<T>({
        url: path,
        method,
        data: body,
        signal,
        headers,
        skipAuth, // skipAuth 플래그를 config에 전달하여 interceptor에서 사용
      } as unknown as Record<string, unknown>)
      return response.data
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } }; message?: string }
      if (err.response && err.response.data && err.response.data.message) {
        throw new Error(err.response.data.message);
      } else if (err.message) {
        throw new Error(err.message);
      } else {
        throw new Error('API 요청 중 알 수 없는 오류가 발생했습니다.');
      }
  }
}

/**
 * MBTI 기반 페르소나 분석 요청을 보냅니다.
 * @param answers MBTI 응답 배열
 * @returns 분석된 `Persona` 객체
 */
export async function postPersonaAnalysis(answers: MbtiAnswer[]): Promise<Persona> {
  // 별도의 persona API base가 필요한 경우 환경변수에서 직접 지정
  const personaBase = import.meta.env.VITE_PERSONA_API_URL || import.meta.env.VITE_API_BASE_URL || '/api';
  return apiRequest<Persona>('/mbti/test', {
    method: 'POST',
    body: { answers },
    skipAuth: false,
    baseOverride: personaBase,
  })
}

export async function postQuestion(payload: { prompt: string, lang: string }): Promise<unknown> {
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
  // NOTE: OAuth 코드 교환 요청은 일반적으로 인증 헤더 없이 호출되어야 합니다.
  // 현재 `skipAuth: false` 로 되어 있는데, 백엔드 요구사항에 따라 `skipAuth: true`로 변경하는 것을 권장합니다.
  const base = import.meta.env.VITE_API_BASE_URL || '/api'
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

// Generic request wrapper for other services that need raw responses
/**
 * POST 요청을 보낼 때 원시 제네릭 타입으로 응답을 받을 수 있는 유틸입니다.
 * @template T 응답 타입
 * @param path 요청 경로
 * @param body 요청 바디
 * @param options baseOverride, skipAuth, headers 등을 지정
 */
export async function postRaw<T = unknown>(
  path: string,
  body?: unknown,
  options: { baseOverride?: string; skipAuth?: boolean; headers?: Record<string, string> } = {},
): Promise<T> {
  return apiRequest<T>(path, {
    method: 'POST',
    body,
    baseOverride: options.baseOverride,
    skipAuth: options.skipAuth,
    headers: options.headers,
  })
}