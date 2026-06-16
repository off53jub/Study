import type { ProgressApi } from '../hooks/useProgress'
import { formatTime } from '../lib/utils'
import { Badge, Card, EmptyState } from './ui'

interface Props {
  api: ProgressApi
  onBack: () => void
}

export function ExamHistory({ api, onBack }: Props) {
  const { exams } = api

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
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">模試の履歴</h1>
      </div>

      {exams.length === 0 ? (
        <Card className="p-6">
          <EmptyState
            emoji="📝"
            title="受験履歴がありません"
            description="模擬試験を受験すると、結果がここに記録されます。"
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {exams.map((e) => {
            const rate = Math.round((e.score / e.maxScore) * 100)
            const d = new Date(e.date)
            const dateStr = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(
              d.getDate(),
            ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
              d.getMinutes(),
            ).padStart(2, '0')}`
            return (
              <Card key={e.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 flex-none items-center justify-center rounded-xl text-lg font-extrabold tabular-nums ${
                        e.passed
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                      }`}
                    >
                      {rate}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold tabular-nums text-slate-800 dark:text-slate-100">
                          {e.score}
                          <span className="text-xs font-normal text-slate-400">/{e.maxScore}点</span>
                        </span>
                        {e.passed ? (
                          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                            合格
                          </Badge>
                        ) : (
                          <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
                            不合格
                          </Badge>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {dateStr}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                    <div>
                      ○✕ {e.oxCorrect}/{e.oxTotal}
                    </div>
                    <div>
                      五肢 {e.choiceCorrect}/{e.choiceTotal}
                    </div>
                    <div className="mt-0.5 tabular-nums">{formatTime(e.durationSec)}</div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
