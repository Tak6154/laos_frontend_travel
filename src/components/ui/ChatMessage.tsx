/**
 * 채팅 인터페이스에서 단일 메시지를 표시하는 컴포넌트입니다.
 * `role` 프롭('system' 또는 'user')에 따라 메시지의 정렬과 스타일이 변경됩니다.
 * @param {ChatMessageProps} props - 컴포넌트 프롭스
 * @param {'system' | 'user'} props.role - 메시지를 보낸 주체 (스타일 결정)
 * @param {React.ReactNode} [props.children] - 메시지 내용
 * @param {string} [props.className] - 추가적으로 적용할 CSS 클래스
 */
import type { ChatMessageProps } from '../../types/all'

export default function ChatMessage({ role, children, className = '' }: ChatMessageProps) {
  const isSystem = role === 'system'
  
  const containerClassName = isSystem ? 'flex' : 'flex justify-end'
  
  const bubbleBaseStyles = 'max-w-[85%] rounded-2xl p-4 shadow-lg'
  const bubbleRoleStyles = isSystem
    ? 'bg-white text-slate-800'
    : 'bg-blue-600 text-white'
  
  const bubbleClassName = [bubbleBaseStyles, bubbleRoleStyles, className]
    .filter(Boolean)
    .join(' ')
  
  return (
    <div className={containerClassName}>
      <div className={bubbleClassName}>{children}</div>
    </div>
  )
}
