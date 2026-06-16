import type { View } from '../types'
import type { ProgressApi } from '../hooks/useProgress'
import { CATEGORIES, CATEGORY_GROUPS } from '../data/categories'
import { QUESTIONS_BY_CATEGORY } from '../data/questions'
import { accent, pct } from '../lib/utils'
import { Card, ProgressBar } from './ui'

interface Props {
  api: ProgressApi
  navigate: (v: View) => void
  onBack: () => void
}

export function CategorySelect({ api, navigate, onBack }: Props) {
  const { progress } = api

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6">
      <div className="mb-5 flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
          aria-label="戻る"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">分野別演習</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            学習したい科目を選んでください
          </p>
        </div>
      </div>

      {CATEGORY_GROUPS.map((group) => (
        <section key={group} className="mb-6">
          <h2 className="mb-2 px-1 text-sm font-bold text-slate-500 dark:text-slate-400">
            {group}
          </h2>
          <div className="space-y-2.5">
            {CATEGORIES.filter((c) => c.group === group).map((cat) => {
              const qs = QUESTIONS_BY_CATEGORY[cat.id] ?? []
              const total = qs.length
              const studied = qs.filter((q) => progress.history[q.id]).length
              // 当該分野の正答率（直近の正誤で集計）
              let attempted = 0
              let correct = 0
              for (const q of qs) {
                const h = progress.history[q.id]
                if (h) {
                  attempted += h.attempts
                  correct += h.correct
                }
              }
              const rate = pct(correct, attempted)
              const a = accent(cat.accent)
              const coverage = pct(studied, total)
              return (
                <Card
                  key={cat.id}
                  className="flex cursor-pointer items-center gap-3 p-4 transition-transform active:scale-[0.99]"
                  onClick={() => navigate({ name: 'quiz', categoryId: cat.id })}
                >
                  <div
                    className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl text-xl ${a.bgSoft}`}
                  >
                    {cat.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-bold text-slate-800 dark:text-slate-100">
                        {cat.name}
                      </h3>
                      <span className="flex-none text-xs font-medium text-slate-400">
                        {total}問
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {cat.description}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <ProgressBar
                        value={coverage}
                        colorClass={a.bg}
                        className="h-1.5 flex-1"
                      />
                      <span className="flex-none text-[11px] font-medium tabular-nums text-slate-400">
                        {attempted > 0 ? `正答率 ${rate}%` : '未学習'}
                      </span>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
