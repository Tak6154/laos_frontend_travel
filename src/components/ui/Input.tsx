// 파일: src/components/ui/Input.tsx
// 설명: 재사용 가능한 입력 컴포넌트입니다.
import type { InputProps } from '../../types/all'
import { useId } from 'react'

/**
 * 입력 컴포넌트
 * @param props InputProps (label, error, helperText 등)
 */
export default function Input({
  label,
  error,
  helperText,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? `input-${generatedId}`
  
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
