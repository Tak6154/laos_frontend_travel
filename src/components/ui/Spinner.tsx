/**
 * 로딩 중임을 나타내는 스피너(Spinner) UI 컴포넌트입니다.
 * CSS 애니메이션을 사용하여 구현되었으며, 별도의 프롭을 받지 않습니다.
 */
export default function Spinner() {
  return (
    <div
      className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"
      aria-hidden="true"
    />
  )
}
