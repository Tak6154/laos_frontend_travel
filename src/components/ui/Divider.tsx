import type { DividerProps } from '../../types/all'

export default function Divider({ text, className = '' }: DividerProps) {
  if (text) {
    return (
      <div
        className={`flex items-center gap-3 ${className}`}
        role="separator"
        aria-label={text}
      >
        <div className="h-px flex-1 bg-slate-200" aria-hidden="true" />
        <span className="text-xs text-slate-500">{text}</span>
        <div className="h-px flex-1 bg-slate-200" aria-hidden="true" />
      </div>
    )
  }

  return <hr className={`h-px bg-slate-200 ${className}`} aria-hidden="true" />
}
