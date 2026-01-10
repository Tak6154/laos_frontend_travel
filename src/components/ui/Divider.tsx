export interface DividerProps {
  text?: string
  className?: string
}

export default function Divider({ text, className = '' }: DividerProps) {
  if (text) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-500">{text}</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>
    )
  }
  
  return <div className={`h-px bg-slate-200 ${className}`} />
}
