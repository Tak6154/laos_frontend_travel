import type { AlertType, AlertProps } from '../../types/all'
/**
 * 사용자에게 정보를 전달하는 알림(Alert) 컴포넌트입니다.
 * 'success', 'error', 'warning', 'info' 네 가지 유형에 따라 다른 스타일을 적용합니다.
 * @param {AlertProps} props - 컴포넌트 프롭스
 * @param {AlertType} [props.type='info'] - 알림의 종류 (색상 결정)
 * @param {React.ReactNode} [props.children] - 알림 내부에 표시될 내용
 * @param {string} [props.className] - 추가적으로 적용할 CSS 클래스
 */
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
