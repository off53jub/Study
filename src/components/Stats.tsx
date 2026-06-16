import { useState } from 'react'
import type { ProgressApi } from '../hooks/useProgress'
import { CATEGORIES } from '../data/categories'
import { QUESTIONS_BY_CATEGORY, TOTAL_QUESTIONS } from '../data/questions'
import { accent, calcStreak, pct } from '../lib/utils'
import { Button, Card, ProgressBar, Stat, EmptyState } from './ui'

interface Props {
  api: ProgressApi
}

export function Stats({ api }: Props) {
  const { progress, exams, resetAll } = api
  const [confirmReset, setConfirmReset] = useState(false)

  const studied = Object.keys(progress.history).length
  const accuracy = pct(progress.totalCorrect, progress.totalAnswered)
  const streak = calcStreak(progress.studyDays)
  const passCount = exams.filter((e) => e.passed).length

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6">
      <header className="mb-5">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">学習統計</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          これまでの学習の記録です
        </p>
      </header>

      {/* 概要 */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="総合正答率" value={`${accuracy}%`} />
        <Stat label="連続学習" value={streak} sub="日" />
        <Stat label="学習問題数" value={`${studied}`} sub={`/ ${TOTAL_QUESTIONS}`} />
        <Stat label="解答回数" value={progress.totalAnswered} />
      </div>

      {/* 分野別正答率 */}
      <Card className="mb-5 p-5">
        <h2 className="mb-3 font-bold text-slate-800 dark:text-slate-100">分野別の成績</h2>
        {progress.totalAnswered === 0 ? (
          <EmptyState
            emoji="📊"
            title="まだデータがありません"
            description="問題を解くと、分野ごとの正答率がここに表示されます。"
          />
        ) : (
          <div className="space-y-3">
            {CATEGORIES.map((cat) => {
              const qs = QUESTIONS_BY_CATEGORY[cat.id] ?? []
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
              return (
                <div key={cat.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                      <span>{cat.emoji}</span>
                      <span className="font-medium">{cat.name}</span>
                    </span>
                    <span className="tabular-nums text-slate-500">
                      {attempted > 0 ? (
                        <>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {rate}%
                          </span>
                          <span className="ml-1 text-xs text-slate-400">
                            ({correct}/{attempted})
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400">未学習</span>
                      )}
                    </span>
                  </div>
                  <ProgressBar value={rate} colorClass={a.bg} className="h-2" />
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* 模試サマリー */}
      <Card className="mb-5 p-5">
        <h2 className="mb-3 font-bold text-slate-800 dark:text-slate-100">模擬試験</h2>
        {exams.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-400">
            まだ模擬試験を受験していません。
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3 text-center">
            <Stat label="受験回数" value={exams.length} />
            <Stat label="合格回数" value={passCount} sub={`/ ${exams.length}`} />
            <Stat
              label="ベスト得点"
              value={exams.reduce((m, e) => Math.max(m, e.score), 0)}
              sub="/ 300"
            />
          </div>
        )}
      </Card>

      {/* データ管理 */}
      <Card className="p-5">
        <h2 className="mb-1 font-bold text-slate-800 dark:text-slate-100">データの管理</h2>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          学習記録はこの端末のブラウザにのみ保存されます。
        </p>
        {!confirmReset ? (
          <Button variant="secondary" onClick={() => setConfirmReset(true)}>
            学習データをリセット
          </Button>
        ) : (
          <div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-950/40">
            <p className="mb-3 text-sm font-medium text-rose-800 dark:text-rose-200">
              すべての学習記録・模試履歴・ブックマークを削除します。よろしいですか？
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setConfirmReset(false)}>
                キャンセル
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={() => {
                  resetAll()
                  setConfirmReset(false)
                }}
              >
                削除する
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
