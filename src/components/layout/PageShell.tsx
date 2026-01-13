import type { PageShellProps } from '../../types/all'

export default function PageShell({
  children,
  outerClassName,
  innerClassName,
}: PageShellProps) {
  return (
    <div className={`min-h-screen bg-slate-50 px-4 ${outerClassName ?? 'py-8'}`}>
      <div className={`mx-auto w-full max-w-md ${innerClassName ?? ''}`}>{children}</div>
    </div>
  )
}
