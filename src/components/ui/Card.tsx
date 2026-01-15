// 파일: src/components/ui/Card.tsx
// 설명: 카드 스타일의 컨테이너 컴포넌트입니다.
import type { CardProps } from '../../types/all'

/**
 * 카드 레이아웃 컴포넌트
 * @param props CardProps
 */
export default function Card({
  children,
  className,
}: CardProps) {
  return <div className={`rounded-2xl bg-white p-6 shadow-lg ${className ?? ''}`}>{children}</div>
}
