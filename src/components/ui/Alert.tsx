import type { ReactNode } from 'react'

export type AlertType = 'success' | 'error' | 'warning' | 'info'

export interface AlertProps {
  type?: AlertType
  children: ReactNode
  className?: string
}

export default function Alert({ type = 'info', children, className = '' }: AlertProps) {
  const baseStyles = 'rounded-2xl border-2 px-4 py-3 text-sm'
  
  const typeStyles: Record<AlertType, string> = {
    success: 'border-green-100 bg-green-50 text-green-700',
    error: 'border-red-100 bg-red-50 text-red-700',
    warning: 'border-yellow-100 bg-yellow-50 text-yellow-700',
    info: 'border-blue-100 bg-blue-50 text-blue-700',
  }
  
  const combinedClassName = [baseStyles, typeStyles[type], className]
    .filter(Boolean)
    .join(' ')
  
  return <div className={combinedClassName}>{children}</div>
}
