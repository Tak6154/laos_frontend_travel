/**
 * 컨텐츠를 시각적으로 구분하는 구분선(Divider) 컴포넌트입니다.
 * `text` 프롭이 제공되면, 구분선 중앙에 텍스트를 함께 표시합니다.
 * @param {DividerProps} props - 컴포넌트 프롭스
 * @param {string} [props.text] - 구분선 중앙에 표시할 텍스트
 * @param {string} [props.className] - 추가적으로 적용할 CSS 클래스
 */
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
