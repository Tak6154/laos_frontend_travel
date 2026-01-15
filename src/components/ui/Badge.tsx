// 파일: src/components/ui/Badge.tsx
// 설명: 작은 배지(라벨)를 표시하는 컴포넌트입니다.
import type { BadgeProps, BadgeVariant } from '../../types/all'

/**
 * 배지(라벨) 컴포넌트
 * @param props BadgeProps
 */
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
