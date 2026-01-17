/**
 * '좋아요' 또는 '즐겨찾기' 기능을 위한 하트 모양 버튼 컴포넌트입니다.
 * `active` 프롭에 따라 하트의 채움 상태가 변경됩니다.
 * @param {HeartButtonProps} props - 컴포넌트 프롭스
 * @param {boolean} props.active - 버튼의 활성화 상태
 * @param {React.MouseEventHandler<HTMLButtonElement>} [props.onClick] - 버튼 클릭 이벤트 핸들러
 * @param {string} props.ariaLabel - 접근성을 위한 'aria-label' 속성
 * @param {string} props.title - 버튼에 대한 툴팁으로 표시될 제목
 * @param {boolean} [props.disabled] - 버튼의 비활성화 상태
 */
import type { HeartButtonProps } from '../../types/all'

export default function HeartButton({
  active,
  onClick,
  ariaLabel,
  title,
  disabled,
}: HeartButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      aria-label={ariaLabel}
      title={title}
    >
      <svg
        viewBox="0 0 24 24"
        className={'h-5 w-5 ' + (active ? 'fill-blue-600' : 'fill-none')}
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          d="M12 21s-7.2-4.6-9.5-8.6C.4 9.1 2.4 5.9 6 5.4c1.8-.3 3.4.5 4.5 1.8 1.1-1.3 2.7-2.1 4.5-1.8 3.6.5 5.6 3.7 3.5 7-2.3 4-9.5 8.6-9.5 8.6z"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
