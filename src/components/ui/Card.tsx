import type { CardProps } from '../../types'

export default function Card({
  children,
  className,
}: CardProps) {
  return <div className={`rounded-2xl bg-white p-6 shadow-lg ${className ?? ''}`}>{children}</div>
}
