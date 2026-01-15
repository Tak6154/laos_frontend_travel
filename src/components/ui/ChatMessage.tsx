// 파일: src/components/ui/ChatMessage.tsx
// 설명: 채팅 메시지를 출력하는 컴포넌트입니다.
import type { ChatMessageProps } from '../../types/all'

/**
 * 채팅 메시지 출력 컴포넌트
 * @param props ChatMessageProps
 */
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
