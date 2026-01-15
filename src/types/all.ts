// Unified types for the project

import type { ReactNode, MouseEventHandler } from 'react'

/**
 * 로그인 / 회원가입 엔드포인트에서 반환하는 응답 타입
 * - 일부 백엔드는 `token` 키를 사용하고, 일부는 `accessToken`을 사용합니다.
 */
export type AuthResponse = { //google login response type
  status?: number
  message?: string
  token?: string
  accessToken?: string
  refreshToken?: string
  email?: string
  username?: string
  userNum?: string | number
}

/**
 * OAuth 토큰 교환 응답 타입
 */
export type OAuthTokenResponse = { // OAuth token response type
  accessToken?: string
  refreshToken?: string
  expires_in?: number
  token_type?: string
}

/**
 * MBTI 질문 응답 타입(서버 전송용)
 */
export type MbtiAnswer = { // for MBTI questionnaire answers 
  questionId: number
  answer: 0 | 1
}

/**
 * OAuth 콜백 결과: 토큰 쌍
 */
export type AuthCallbackResult = { // OAuth callback result type
  accessToken?: string
  refreshToken?: string
}




export type Persona = {
  keyword: string
  tags: string[]
  description: string
  recommendations?: {
    id: string
    rank: string
    title: string
    reason: string
  }[]
  
}

export type Question = { // MBTI 질문 타입
  title: string
  options: [string, string]
}

// Component prop types
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children?: ReactNode
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error'
export interface BadgeProps {
  variant?: BadgeVariant
  children?: ReactNode
  className?: string
}

export type AlertType = 'success' | 'error' | 'warning' | 'info'
export interface AlertProps {
  type?: AlertType
  children?: ReactNode
  className?: string
}

export type MessageRole = 'system' | 'user'
export interface ChatMessageProps {
  role: MessageRole
  children?: ReactNode
  className?: string
}

export interface DividerProps {
  text?: string
  className?: string
}

export interface CardProps {
  children?: ReactNode
  className?: string
}

export interface HeartButtonProps {
  active: boolean
  onClick?: MouseEventHandler<HTMLButtonElement>
  ariaLabel: string
  title: string
  disabled?: boolean
}

export interface ProgressBarProps {
  percent: number
}

export type ToggleTab<T extends string> = {
  value: T
  label: string
}

export interface ToggleTabsProps<T extends string> {
  value: T
  onChange: (value: T) => void
  left: ToggleTab<T>
  right: ToggleTab<T>
}

export interface PageShellProps {
  children?: ReactNode
  outerClassName?: string
  innerClassName?: string
}
