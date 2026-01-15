// 파일: src/components/ui/Spinner.tsx
// 설명: 로딩 표시(스피너)를 렌더링하는 단순 컴포넌트입니다.
/**
 * 스피너 렌더링 컴포넌트
 */
export default function Spinner() {
  return (
    <div
      className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"
      aria-hidden="true"
    />
  )
}
