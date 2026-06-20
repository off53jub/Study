// 麻雀牌の見た目を CSS で描画するコンポーネント。
// 画像を使わず端末非依存で表示できるようにしている。

import { HONOR_LABELS, isSuited, numberOf, suitOf } from '../lib/tiles'

type Size = 'sm' | 'md' | 'lg'

const SIZE_CLASS: Record<Size, string> = {
  sm: 'w-7 h-10 text-[11px] rounded-md',
  md: 'w-10 h-14 text-base rounded-lg',
  lg: 'w-12 h-16 text-lg rounded-lg',
}

// 牌の面はライト/ダークどちらでも明色（白系）で描画するため、
// 文字色はテーマに依らず濃色で固定する（ダークで字牌が消えるのを防ぐ）。
const SUIT_COLOR: Record<string, string> = {
  m: 'text-rose-600',
  p: 'text-sky-600',
  s: 'text-emerald-600',
  z: 'text-slate-800',
}

const SUIT_MARK: Record<string, string> = {
  m: '萬',
  p: '筒',
  s: '索',
}

export interface TileProps {
  tile: number
  size?: Size
  /** クリック可能にする場合のハンドラ */
  onClick?: () => void
  /** ツモ牌など強調表示 */
  highlight?: boolean
  /** 正解（最善打）として強調 */
  correct?: boolean
  /** 誤答として強調 */
  wrong?: boolean
  /** 押下不可 */
  disabled?: boolean
  /** ラベル（残り枚数など）を牌の下に表示 */
  badge?: string
}

export function Tile({
  tile,
  size = 'md',
  onClick,
  highlight,
  correct,
  wrong,
  disabled,
  badge,
}: TileProps) {
  const suit = suitOf(tile)
  const color = SUIT_COLOR[suit]
  const interactive = !!onClick && !disabled

  const face = isSuited(tile) ? (
    <>
      <span className="font-bold leading-none">{numberOf(tile)}</span>
      <span className="leading-none opacity-80" style={{ fontSize: '0.7em' }}>
        {SUIT_MARK[suit]}
      </span>
    </>
  ) : (
    <span className="font-bold leading-none">{HONOR_LABELS[tile - 27]}</span>
  )

  const ring = correct
    ? 'ring-2 ring-emerald-500'
    : wrong
      ? 'ring-2 ring-rose-500'
      : highlight
        ? 'ring-2 ring-amber-400'
        : ''

  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        type="button"
        onClick={interactive ? onClick : undefined}
        disabled={!interactive}
        aria-label={`牌 ${numberOf(tile) || ''}${suit}`}
        className={[
          SIZE_CLASS[size],
          color,
          ring,
          'flex flex-col items-center justify-center',
          'bg-gradient-to-b from-white to-slate-100',
          'dark:from-slate-100 dark:to-slate-300',
          'border border-slate-300 dark:border-slate-400',
          'shadow-sm select-none',
          interactive
            ? 'cursor-pointer transition active:translate-y-0.5 hover:-translate-y-0.5 hover:shadow-md'
            : 'cursor-default',
          highlight ? '-translate-y-1' : '',
        ].join(' ')}
      >
        {face}
      </button>
      {badge !== undefined && (
        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {badge}
        </span>
      )}
    </div>
  )
}
