/**
 * 두 개의 선택지 중 하나를 선택하는 토글 탭(Toggle Tabs) UI 컴포넌트입니다.
 * 상위 컴포넌트에서 `value`와 `onChange` 핸들러를 받아 상태를 제어하는 제어 컴포넌트입니다.
 * @template T - 탭의 `value`에 사용될 문자열 리터럴 타입
 * @param {ToggleTabsProps<T>} props - 컴포넌트 프롭스
 */
import type { ToggleTabsProps } from '../../types/all'

export default function ToggleTabs<T extends string>({
  value,
  onChange,
  left,
  right,
}: ToggleTabsProps<T>) {
  const activeClass = 'border-blue-600 bg-blue-600 text-white'
  const inactiveClass = 'border-slate-200 bg-white text-slate-700 hover:bg-blue-50'

  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={() => onChange(left.value)}
        className={
          'rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-colors ' +
          (value === left.value ? activeClass : inactiveClass)
        }
      >
        {left.label}
      </button>
      <button
        type="button"
        onClick={() => onChange(right.value)}
        className={
          'rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-colors ' +
          (value === right.value ? activeClass : inactiveClass)
        }
      >
        {right.label}
      </button>
    </div>
  )
}
