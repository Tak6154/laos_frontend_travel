import type { InputHTMLAttributes } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export default function Input({
  label,
  error,
  helperText,
  id,
  className = '',
  ...props
}: InputProps) {
  const inputId = id || `input-${Math.random().toString(36).slice(2, 9)}`
  
  const baseStyles = 'w-full rounded-2xl border-2 bg-white px-4 py-3 outline-none transition-colors'
  const normalStyles = 'border-slate-200 text-slate-900 focus:border-blue-500'
  const errorStyles = 'border-red-300 text-red-900 focus:border-red-500'
  
  const inputClassName = [
    baseStyles,
    error ? errorStyles : normalStyles,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`${label ? 'mt-2' : ''} ${inputClassName}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
      {!error && helperText && (
        <p className="mt-1 text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  )
}
