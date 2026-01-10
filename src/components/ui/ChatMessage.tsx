import type { ReactNode } from 'react'

export type MessageRole = 'system' | 'user'

export interface ChatMessageProps {
  role: MessageRole
  children: ReactNode
  className?: string
}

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
