// 파일: src/components/ui/ProgressBar.tsx
// 설명: 진행률 바 컴포넌트입니다.
import type { ProgressBarProps } from '../../types/all'

/**
 * 진행률 표시 컴포넌트
 * @param percent 진행률(0-100)
 */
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
