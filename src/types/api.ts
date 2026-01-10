export type AuthResponse = {
  status?: number
  message?: string
  token?: string // legacy
  accessToken?: string
  refreshToken?: string
  email?: string
  username?: string
  user_num?: string | number
}

export type OAuthTokenResponse = {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  token_type?: string
}

export type MbtiAnswer = {
  questionId: number
  answer: 0 | 1
}
