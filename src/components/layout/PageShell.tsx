// 파일: src/components/layout/PageShell.tsx
// 설명: 페이지 공통 레이아웃(헤더/컨테이너)을 제공하는 컴포넌트입니다.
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
