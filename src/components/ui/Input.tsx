/**
 * 라벨, 에러 메시지, 도움말 텍스트를 포함하는 재사용 가능한 입력 필드 컴포넌트입니다.
 * `id`가 제공되지 않으면 `useId`를 통해 자동으로 고유 ID를 생성하여 접근성을 보장합니다.
 * @param {InputProps} props - `label`, `error`, `helperText` 등 입력 필드의 상태와 외형을 제어하는 프롭스
 */
import { useId } from 'react'
import type { InputProps } from '../../types/all'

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
