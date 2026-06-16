import type { View } from '../types'
import type { ProgressApi } from '../hooks/useProgress'
import { TOTAL_QUESTIONS } from '../data/questions'
import { calcStreak, pct } from '../lib/utils'
import { Card, ProgressBar } from './ui'

interface Props {
  api: ProgressApi
  navigate: (v: View) => void
}

export function Home({ api, navigate }: Props) {
  const { progress, exams } = api
  const studied = Object.keys(progress.history).length
  const coverage = pct(studied, TOTAL_QUESTIONS)
  const accuracy = pct(progress.totalCorrect, progress.totalAnswered)
  const streak = calcStreak(progress.studyDays)
  const bestExam = exams.reduce((m, e) => Math.max(m, e.score), 0)

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6">
      {/* ヘッダー */}
      <header className="mb-6">
        <div className="flex items-center gap-2">
          <span className="text-3xl">📈</span>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              証券外務員二種 学習アプリ
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              合格に向けて、今日も一歩ずつ。
            </p>
          </div>
        </div>
      </header>

      {/* 進捗サマリー */}
      <Card className="mb-5 overflow-hidden">
        <div className="bg-gradient-to-br from-brand-600 to-indigo-800 p-5 text-white">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium opacity-80">総合正答率</div>
              <div className="text-4xl font-extrabold tabular-nums">{accuracy}%</div>
            </div>
            <div className="text-right text-sm">
              <div className="flex items-center gap-1">
                <span>🔥</span>
                <span className="font-bold">{streak}</span>
                <span className="opacity-80">日連続</span>
              </div>
              <div className="mt-1 opacity-80">
                解答 {progress.totalAnswered} 回
              </div>
            </div>
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs opacity-90">
              <span>学習カバー率</span>
              <span>
                {studied}/{TOTAL_QUESTIONS}問
              </span>
            </div>
            <ProgressBar value={coverage} colorClass="bg-white" className="bg-white/25" />
          </div>
        </div>
      </Card>

      {/* メインアクション */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        <ActionTile
          emoji="📝"
          title="模擬試験"
          subtitle="本番形式・300点満点"
          className="from-rose-500 to-rose-700"
          onClick={() => navigate({ name: 'exam' })}
        />
        <ActionTile
          emoji="📚"
          title="分野別演習"
          subtitle="12分野から選択"
          className="from-emerald-500 to-emerald-700"
          onClick={() => navigate({ name: 'categories' })}
        />
        <ActionTile
          emoji="🔁"
          title="間違えた問題"
          subtitle={`${progress.wrongQueue.length}問を復習`}
          className="from-amber-500 to-orange-600"
          onClick={() => navigate({ name: 'quiz', categoryId: 'wrong' })}
        />
        <ActionTile
          emoji="⭐"
          title="ブックマーク"
          subtitle={`${progress.bookmarks.length}問を確認`}
          className="from-sky-500 to-blue-700"
          onClick={() => navigate({ name: 'quiz', categoryId: 'bookmarks' })}
        />
      </div>

      {/* ランダム演習 */}
      <Card
        className="mb-5 flex cursor-pointer items-center gap-4 p-4 transition-transform active:scale-[0.99]"
        onClick={() => navigate({ name: 'quiz', categoryId: 'all' })}
      >
        <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-brand-100 text-2xl dark:bg-brand-900/50">
          🎲
        </div>
        <div className="flex-1">
          <div className="font-bold text-slate-800 dark:text-slate-100">ランダム演習</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            全分野から30問をランダム出題
          </div>
        </div>
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </Card>

      {/* 模試ベストスコア */}
      {exams.length > 0 && (
        <Card
          className="flex cursor-pointer items-center gap-4 p-4"
          onClick={() => navigate({ name: 'examHistory' })}
        >
          <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-amber-100 text-2xl dark:bg-amber-900/40">
            🏆
          </div>
          <div className="flex-1">
            <div className="font-bold text-slate-800 dark:text-slate-100">
              模試ベスト {bestExam}点
              <span className="ml-1 text-xs font-normal text-slate-400">/ 300点</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              受験回数 {exams.length} 回 ・ 履歴を見る
            </div>
          </div>
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Card>
      )}
    </div>
  )
}

function ActionTile({
  emoji,
  title,
  subtitle,
  className,
  onClick,
}: {
  emoji: string
  title: string
  subtitle: string
  className: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-start gap-1 rounded-2xl bg-gradient-to-br p-4 text-left text-white shadow-sm transition-transform active:scale-[0.98] ${className}`}
    >
      <span className="text-2xl">{emoji}</span>
      <span className="mt-1 font-bold">{title}</span>
      <span className="text-xs opacity-90">{subtitle}</span>
    </button>
  )
}
