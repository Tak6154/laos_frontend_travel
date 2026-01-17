/**
 * 진행률을 시각적으로 나타내는 프로그레스 바(Progress Bar) 컴포넌트입니다.
 * `percent` 프롭은 0과 100 사이의 값으로 자동 조정되어 막대의 너비를 결정합니다.
 * @param {ProgressBarProps} props - 컴포넌트 프롭스
 * @param {number} props.percent - 채워질 진행률 (0-100)
 */
import type { ProgressBarProps } from '../../types/all'

export default function ProgressBar({ percent }: ProgressBarProps) {
  const safe = Math.min(100, Math.max(0, percent))
  return (
    <div className="h-2 w-full rounded-full bg-slate-200">
      <div
        className="h-2 rounded-full bg-blue-500 transition-[width] duration-300"
        style={{ width: `${safe}%` }}
      />
    </div>
  )
}
