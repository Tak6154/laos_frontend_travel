// Unified types for the project

import type { ReactNode, MouseEventHandler } from 'react'

export type AuthResponse = { //google login response type
  status?: number
  message?: string
  token?: string
  accessToken?: string
  refreshToken?: string
  email?: string
  username?: string
  user_num?: string | number
}

export type OAuthTokenResponse = { // OAuth token response type
  access_token?: string
  refresh_token?: string
  expires_in?: number
  token_type?: string
}

export type MbtiAnswer = { // for MBTI questionnaire answers 
  questionId: number
  answer: 0 | 1
}


export type AuthCallbackResult = { 
  token?: string
  accessToken?: string
  refreshToken?: string
}

export type Destination = {
  id: string
  name: string
  description: string
}

export type Recommendation = {
  id: string
  rank: string
  title: string
  reason: string
}

export type ItineraryItem = {
  id: string
  title: string
  description: string
}

export type ItineraryDay = {
  day: number
  title: string
  items: ItineraryItem[]
}

export type Persona = {
  keyword: string
  tags: string[]
  description: string
  destinations: Destination[]
  itinerary: ItineraryDay[]
  recommendations?: Recommendation[]
}

export type StoredUser = {
  email: string
  username: string
  password: string
}

export type HistoryEntry = {
  id: string
  createdAt: number
  persona: Persona
}

export type Question = {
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
