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
