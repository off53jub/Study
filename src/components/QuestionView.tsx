import type { Question } from '../types'
import { CATEGORY_MAP } from '../data/categories'
import { accent } from '../lib/utils'

interface Props {
  question: Question
  /** 現在選択中のインデックス（未選択は null） */
  selected: number | null
  /** 正解・不正解の色分けと解説を表示するか */
  revealed: boolean
  onSelect: (index: number) => void
  /** 選択変更を不可にする（解説表示後など） */
  locked?: boolean
  /** ブックマーク状態と切替（省略時は非表示） */
  bookmarked?: boolean
  onToggleBookmark?: () => void
  /** 問題番号表示（例: 3 / 70） */
  indexLabel?: string
}

const OX_LABELS = ['○（正しい）', '×（誤り）']

export function QuestionView({
  question,
  selected,
  revealed,
  onSelect,
  locked,
  bookmarked,
  onToggleBookmark,
  indexLabel,
}: Props) {
  const cat = CATEGORY_MAP[question.category]
  const a = accent(cat.accent)
  const isOx = question.type === 'ox'
  const options = isOx ? OX_LABELS : question.choices ?? []

  const optionClass = (i: number) => {
    const base =
      'w-full rounded-xl border px-4 py-3.5 text-left text-[15px] leading-relaxed transition-all duration-150 flex items-start gap-3'
    if (revealed) {
      if (i === question.answer) {
        return `${base} border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-100`
      }
      if (i === selected) {
        return `${base} border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-100`
      }
      return `${base} border-slate-200 bg-white text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500`
    }
    if (i === selected) {
      return `${base} border-brand-500 bg-brand-50 text-brand-900 ring-1 ring-brand-500 dark:border-brand-500 dark:bg-brand-950/40 dark:text-brand-100`
    }
    return `${base} border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-700 dark:hover:bg-slate-800`
  }

  const marker = (i: number) => {
    if (isOx) return i === 0 ? '○' : '×'
    return String.fromCharCode(65 + i) // A, B, C, D, E
  }

  return (
    <div className="animate-fade-in">
      {/* ヘッダー */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${a.bgSoft} ${a.text}`}
          >
            <span aria-hidden>{cat.emoji}</span>
            {cat.name}
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {isOx ? '○✕問題' : '五肢選択'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {indexLabel && (
            <span className="text-xs font-medium tabular-nums text-slate-400">
              {indexLabel}
            </span>
          )}
          {onToggleBookmark && (
            <button
              onClick={onToggleBookmark}
              aria-label="ブックマーク"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill={bookmarked ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                style={bookmarked ? { color: '#f59e0b' } : undefined}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-4-7 4V5z"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* 問題文 */}
      <div className="prose-jp mb-5 whitespace-pre-wrap text-[17px] font-medium text-slate-900 dark:text-slate-50">
        {question.question}
      </div>

      {/* 選択肢 */}
      <div className={`grid gap-2.5 ${isOx ? 'sm:grid-cols-2' : ''}`}>
        {options.map((opt, i) => (
          <button
            key={i}
            disabled={locked}
            onClick={() => onSelect(i)}
            className={optionClass(i)}
          >
            <span
              className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-bold ${
                revealed && i === question.answer
                  ? 'bg-emerald-500 text-white'
                  : revealed && i === selected
                    ? 'bg-rose-500 text-white'
                    : i === selected
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
              }`}
            >
              {marker(i)}
            </span>
            <span className="flex-1">{opt}</span>
          </button>
        ))}
      </div>

      {/* 解説 */}
      {revealed && (
        <div className="animate-fade-in mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="mb-1.5 flex items-center gap-2">
            {selected === question.answer ? (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                ✓ 正解
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-rose-600 dark:text-rose-400">
                ✕ 不正解
              </span>
            )}
            <span className="text-xs font-semibold text-slate-500">解説</span>
          </div>
          <p className="prose-jp text-sm text-slate-700 dark:text-slate-300">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  )
}
