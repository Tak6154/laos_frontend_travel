// 파일: src/types/all.ts
// 설명: 애플리케이션 전체에서 사용되는 공통 타입을 정의합니다.

import type { ReactNode, MouseEventHandler } from 'react'

/**
 * 로그인 또는 회원가입 API의 응답 형식을 정의합니다.
 * 백엔드 구현에 따라 `token` 또는 `accessToken` 필드를 포함할 수 있습니다.
 */
export type AuthResponse = {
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
 * OAuth 토큰 교환 API의 응답 형식을 정의합니다.
 */
export type OAuthTokenResponse = {
  accessToken?: string
  refreshToken?: string
  expires_in?: number
  token_type?: string
}

/**
 * MBTI 질문에 대한 답변 형식을 정의합니다. (서버 전송용)
 */
export type MbtiAnswer = {
  questionId: number
  answer: 0 | 1
}

/**
 * OAuth 콜백 성공 시 반환되는 토큰 결과의 형식을 정의합니다.
 */
export type AuthCallbackResult = {
  accessToken?: string
  refreshToken?: string
}

/**
 * 사용자의 페르소나 데이터 모델을 정의합니다.
 * MBTI 결과 키워드, 태그, 설명 및 추천 여행지 목록을 포함합니다.
 */
export type Persona = {
  keyword: string
  tags: string[]
  description: string
  recommendations?: {
    id:string
    rank: string
    title: string
    reason: string
  }[]
}

/**
 * MBTI 질문의 형식을 정의합니다.
 */
export type Question = {
  title: string
  options: [string, string]
}

// UI 컴포넌트 Prop 타입을 정의합니다.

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
