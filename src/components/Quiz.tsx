import { useMemo, useState } from 'react'
import type { Question } from '../types'
import type { ProgressApi } from '../hooks/useProgress'
import { shuffle, pct } from '../lib/utils'
import { QuestionView } from './QuestionView'
import { Button, Card, ProgressBar, EmptyState } from './ui'

interface Props {
  questions: Question[]
  title: string
  api: ProgressApi
  onExit: () => void
}

interface SessionResult {
  questionId: string
  correct: boolean
}

export function Quiz({ questions, title, api, onExit }: Props) {
  const order = useMemo(() => shuffle(questions), [questions])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [results, setResults] = useState<SessionResult[]>([])
  const [finished, setFinished] = useState(false)

  if (order.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <BackBar title={title} onExit={onExit} />
        <Card className="p-6">
          <EmptyState
            emoji="📭"
            title="出題できる問題がありません"
            description="この条件に該当する問題がまだありません。別の分野を選んでみましょう。"
          />
        </Card>
      </div>
    )
  }

  const current = order[index]

  const handleSelect = (i: number) => {
    if (revealed) return
    setSelected(i)
  }

  const handleConfirm = () => {
    if (selected === null) return
    const correct = selected === current.answer
    setRevealed(true)
    setResults((r) => [...r, { questionId: current.id, correct }])
    api.recordAnswer(current.id, correct)
  }

  const handleNext = () => {
    if (index + 1 >= order.length) {
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setSelected(null)
    setRevealed(false)
  }

  if (finished) {
    const correctCount = results.filter((r) => r.correct).length
    const rate = pct(correctCount, results.length)
    const wrong = results.filter((r) => !r.correct)
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <BackBar title={title} onExit={onExit} />
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-center text-white">
            <div className="text-sm font-medium opacity-90">演習結果</div>
            <div className="mt-2 text-5xl font-extrabold tabular-nums">{rate}%</div>
            <div className="mt-1 text-sm opacity-90">
              {results.length}問中 {correctCount}問 正解
            </div>
          </div>
          <div className="p-5">
            <div className="mb-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-center dark:bg-emerald-950/40">
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {correctCount}
                </div>
                <div className="text-xs text-slate-500">正解</div>
              </div>
              <div className="rounded-xl bg-rose-50 p-3 text-center dark:bg-rose-950/40">
                <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
                  {wrong.length}
                </div>
                <div className="text-xs text-slate-500">不正解</div>
              </div>
            </div>
            {wrong.length > 0 && (
              <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                間違えた {wrong.length} 問は「復習（間違えた問題）」に追加されました。
              </p>
            )}
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={onExit}>
                ホームへ戻る
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  setIndex(0)
                  setSelected(null)
                  setRevealed(false)
                  setResults([])
                  setFinished(false)
                }}
              >
                もう一度
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  const progress = ((index + (revealed ? 1 : 0)) / order.length) * 100
  const sessionCorrect = results.filter((r) => r.correct).length

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <BackBar title={title} onExit={onExit} />

      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
          <span>
            問題 {index + 1} / {order.length}
          </span>
          <span className="tabular-nums">
            正解 {sessionCorrect} / {results.length}
          </span>
        </div>
        <ProgressBar value={progress} />
      </div>

      <Card className="p-5">
        <QuestionView
          question={current}
          selected={selected}
          revealed={revealed}
          onSelect={handleSelect}
          locked={revealed}
          bookmarked={api.isBookmarked(current.id)}
          onToggleBookmark={() => api.toggleBookmark(current.id)}
        />

        <div className="mt-5 flex gap-3">
          {!revealed ? (
            <Button
              className="flex-1"
              onClick={handleConfirm}
              disabled={selected === null}
            >
              解答する
            </Button>
          ) : (
            <Button className="flex-1" onClick={handleNext}>
              {index + 1 >= order.length ? '結果を見る' : '次の問題へ →'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

function BackBar({ title, onExit }: { title: string; onExit: () => void }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <button
        onClick={onExit}
        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
        aria-label="戻る"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h1>
    </div>
  )
}
