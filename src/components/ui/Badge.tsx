/**
 * 작은 텍스트 라벨을 강조하기 위한 배지(Badge) 컴포넌트입니다.
 * 'primary', 'success', 'warning', 'error' 등 다양한 시각적 변형(variant)을 지원합니다.
 * @param {BadgeProps} props - 컴포넌트 프롭스
 * @param {BadgeVariant} [props.variant='default'] - 배지의 스타일 (색상 결정)
 * @param {React.ReactNode} [props.children] - 배지 내부에 표시될 내용
 * @param {string} [props.className] - 추가적으로 적용할 CSS 클래스
 */
import type { BadgeProps, BadgeVariant } from '../../types/all'

export default function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
  const baseStyles = 'inline-block rounded-full px-3 py-1 text-sm'
  
  const variantStyles: Record<BadgeVariant, string> = {
    default: 'bg-slate-100 text-slate-700',
    primary: 'bg-blue-50 text-blue-700',
    success: 'bg-green-50 text-green-700',
    warning: 'bg-yellow-50 text-yellow-700',
    error: 'bg-red-50 text-red-700',
  }
  
  const combinedClassName = [baseStyles, variantStyles[variant], className]
    .filter(Boolean)
    .join(' ')
  
  return <span className={combinedClassName}>{children}</span>
}
