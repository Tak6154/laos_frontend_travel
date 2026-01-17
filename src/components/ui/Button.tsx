/**
 * 다양한 스타일과 크기를 지원하는 재사용 가능한 버튼 컴포넌트입니다.
 * `variant`, `size`, `fullWidth` 등의 프롭을 통해 디자인을 유연하게 변경할 수 있습니다.
 * @param {ButtonProps} props - `variant`, `size`, `fullWidth` 등 버튼의 외형과 동작을 제어하는 프롭스
 */
import type { ButtonProps, ButtonVariant, ButtonSize } from '../../types/all'

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  disabled,
  type,
  ...props
}: ButtonProps) {
  const baseStyles = 'rounded-2xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
  
  const variantStyles: Record<ButtonVariant, string> = {
    primary: 'bg-blue-600 text-white shadow-lg hover:bg-blue-700 disabled:bg-blue-400',
    secondary: 'bg-slate-600 text-white shadow-lg hover:bg-slate-700 disabled:bg-slate-400',
    outline: 'border-2 border-slate-200 bg-white text-slate-700 shadow-lg hover:bg-blue-50 disabled:bg-slate-100 disabled:text-slate-400',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 disabled:text-slate-400',
  }
  
  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-6 py-4 text-base',
  }
  
  const widthStyle = fullWidth ? 'w-full' : ''
  
  const combinedClassName = [
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    widthStyle,
className,
  ]
    .filter(Boolean)
    .join(' ')
  
  return (
    <button
      type={type ?? 'button'}
      className={combinedClassName}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
