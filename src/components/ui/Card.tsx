/**
 * 컨텐츠를 감싸는 카드 UI를 제공하는 컴포넌트입니다.
 * 둥근 모서리, 그림자, 패딩이 적용된 스타일을 가집니다.
 * @param {CardProps} props - 컴포넌트 프롭스
 * @param {React.ReactNode} [props.children] - 카드 내부에 표시될 컨텐츠
 * @param {string} [props.className] - 추가적으로 적용할 CSS 클래스
 */
import type { CardProps } from '../../types/all'

export default function Card({
  children,
  className,
}: CardProps) {
  return <div className={`rounded-2xl bg-white p-6 shadow-lg ${className ?? ''}`}>{children}</div>
}
