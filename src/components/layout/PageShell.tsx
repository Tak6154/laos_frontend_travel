/**
 * 페이지의 공통적인 외부 레이아웃을 담당하는 쉘(Shell) 컴포넌트입니다.
 * 전체 화면을 차지하며, 일관된 배경색과 패딩, 중앙 정렬된 컨텐츠 영역을 제공합니다.
 * @param {PageShellProps} props - 컴포넌트 프롭스
 * @param {React.ReactNode} [props.children] - 내부에 렌더링될 자식 요소들
 * @param {string} [props.outerClassName] - 최외곽 div에 적용할 추가 CSS 클래스
 * @param {string} [props.innerClassName] - 컨텐츠 컨테이너 div에 적용할 추가 CSS 클래스
 */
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
