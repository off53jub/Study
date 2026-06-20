import { useEffect, useMemo, useState } from 'react'
import { Tile } from './components/Tile'
import { toTileList } from './lib/tiles'
import { generateProblem, type Difficulty, type Problem } from './lib/generate'
import type { DiscardEval } from './lib/shanten'
import {
  loadStats,
  saveStats,
  loadTheme,
  saveTheme,
  loadDifficulty,
  saveDifficulty,
  emptyStats,
  type Stats,
  type Theme,
} from './lib/storage'

const DIFF_LABEL: Record<Difficulty, string> = {
  easy: 'やさしい（テンパイ〜1向聴）',
  normal: 'ふつう（1〜2向聴）',
  hard: 'むずかしい（2〜3向聴）',
}

const SHANTEN_LABEL = (s: number): string =>
  s <= 0 ? 'テンパイ' : `${s}向聴`

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => loadTheme())
  const [difficulty, setDifficulty] = useState<Difficulty>(() => loadDifficulty())
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const [problem, setProblem] = useState<Problem | null>(null)
  const [picked, setPicked] = useState<number | null>(null)

  // テーマ適用
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    saveTheme(theme)
  }, [theme])

  useEffect(() => saveDifficulty(difficulty), [difficulty])
  useEffect(() => saveStats(stats), [stats])

  // 初回・難易度変更時に出題
  useEffect(() => {
    setProblem(generateProblem(difficulty))
    setPicked(null)
  }, [difficulty])

  const handTiles = useMemo(() => (problem ? toTileList(problem.hand) : []), [problem])
  // ツモ牌は手牌をソートした並びの中で「最後の1枚」だけ浮かせて示す
  const drawnIndex = useMemo(
    () => (problem ? handTiles.lastIndexOf(problem.drawn) : -1),
    [problem, handTiles],
  )

  const answered = picked !== null
  const isCorrect = answered && problem ? problem.optimal.has(picked) : false

  const pickedEval: DiscardEval | undefined = useMemo(() => {
    if (!problem || picked === null) return undefined
    return problem.evals.find((e) => e.tile === picked)
  }, [problem, picked])

  const onPick = (tile: number) => {
    if (!problem || answered) return
    setPicked(tile)
    const correct = problem.optimal.has(tile)
    setStats((s) => {
      const streak = correct ? s.streak + 1 : 0
      return {
        total: s.total + 1,
        correct: s.correct + (correct ? 1 : 0),
        streak,
        bestStreak: Math.max(s.bestStreak, streak),
      }
    })
  }

  const nextProblem = () => {
    setProblem(generateProblem(difficulty))
    setPicked(null)
  }

  const resetStats = () => {
    if (confirm('学習記録をリセットしますか？')) setStats({ ...emptyStats })
  }

  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-colors">
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-5">
        {/* ヘッダー */}
        <header className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              麻雀 何切る 🀄
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              牌効率（受け入れ最大化）でベストな打牌を選ぼう
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-full border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-600"
            aria-label="テーマ切り替え"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </header>

        {/* スコア */}
        <section className="mb-4 grid grid-cols-3 gap-2 text-center">
          <Stat label="正答率" value={`${accuracy}%`} sub={`${stats.correct}/${stats.total}`} />
          <Stat label="連続正解" value={`${stats.streak}`} sub={`最高 ${stats.bestStreak}`} />
          <button
            type="button"
            onClick={resetStats}
            className="rounded-xl bg-white p-2 text-xs text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-400"
          >
            記録リセット
          </button>
        </section>

        {/* 難易度 */}
        <section className="mb-5">
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            難易度
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={[
                  'rounded-xl px-2 py-2 text-xs font-medium transition',
                  difficulty === d
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-white text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300',
                ].join(' ')}
              >
                {d === 'easy' ? 'やさしい' : d === 'normal' ? 'ふつう' : 'むずかしい'}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">{DIFF_LABEL[difficulty]}</p>
        </section>

        {/* 手牌 */}
        {problem && (
          <section className="rounded-2xl bg-green-700/90 p-4 shadow-lg dark:bg-green-800/80">
            <div className="mb-2 flex items-center justify-between text-xs text-green-50/90">
              <span>あなたの手牌（14枚）</span>
              <span>{answered ? '' : '切る牌をタップ'}</span>
            </div>
            <div className="flex flex-wrap items-end justify-center gap-1">
              {handTiles.map((t, i) => (
                <Tile
                  key={`${t}-${i}`}
                  tile={t}
                  size="md"
                  highlight={!answered && i === drawnIndex}
                  correct={answered && problem.optimal.has(t)}
                  wrong={answered && picked === t && !problem.optimal.has(t)}
                  disabled={answered}
                  onClick={() => onPick(t)}
                />
              ))}
            </div>
            <p className="mt-2 text-center text-[11px] text-green-50/70">
              浮いて強調されている牌がツモ牌です
            </p>
          </section>
        )}

        {/* 結果 */}
        {answered && problem && pickedEval && (
          <Result
            problem={problem}
            picked={picked!}
            pickedEval={pickedEval}
            isCorrect={isCorrect}
            onNext={nextProblem}
          />
        )}

        <footer className="mt-8 text-center text-[11px] leading-relaxed text-slate-400">
          受け入れ枚数は手牌のみから計算した理論値です（ドラ・点数・場況は考慮しません）。
          <br />
          学習記録はこの端末のブラウザ内（localStorage）にのみ保存されます。
        </footer>
      </div>
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl bg-white p-2 shadow-sm dark:bg-slate-800">
      <div className="text-[10px] text-slate-400">{label}</div>
      <div className="text-lg font-bold tabular-nums">{value}</div>
      <div className="text-[10px] text-slate-400 tabular-nums">{sub}</div>
    </div>
  )
}

function Result({
  problem,
  picked,
  pickedEval,
  isCorrect,
  onNext,
}: {
  problem: Problem
  picked: number
  pickedEval: DiscardEval
  isCorrect: boolean
  onNext: () => void
}) {
  const best = problem.evals[0]
  // 同じ最小向聴の打牌だけをランキング表示（向聴が落ちる打牌は末尾にまとめる）
  const sameShanten = problem.evals.filter((e) => e.shanten === best.shanten)
  const worse = problem.evals.filter((e) => e.shanten !== best.shanten)

  return (
    <section className="mt-4 rounded-2xl bg-white p-4 shadow-lg dark:bg-slate-800">
      <div
        className={[
          'mb-3 rounded-xl px-3 py-2 text-sm font-bold',
          isCorrect
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
            : 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
        ].join(' ')}
      >
        {isCorrect ? '✅ 正解！最善の打牌です' : '❌ 惜しい！もっと広い打牌があります'}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">あなたの打牌</span>
          <Tile tile={picked} size="sm" wrong={!isCorrect} correct={isCorrect} />
          <span className="tabular-nums">
            {SHANTEN_LABEL(pickedEval.shanten)} / 受け {pickedEval.ukeire.count}枚
          </span>
        </div>
        {!isCorrect && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">最善打</span>
            {[...problem.optimal].map((t) => (
              <Tile key={t} tile={t} size="sm" correct />
            ))}
            <span className="tabular-nums">
              {SHANTEN_LABEL(best.shanten)} / 受け {best.ukeire.count}枚
            </span>
          </div>
        )}
      </div>

      {/* 最善打の受け入れ牌 */}
      <div className="mb-4">
        <div className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          最善打のあとの受け入れ牌（{best.ukeire.count}枚）
        </div>
        <div className="flex flex-wrap items-end gap-1">
          {best.ukeire.tiles.length === 0 ? (
            <span className="text-xs text-slate-400">（和了済み）</span>
          ) : (
            best.ukeire.tiles.map((t) => <Tile key={t} tile={t} size="sm" />)
          )}
        </div>
      </div>

      {/* 打牌ランキング */}
      <div className="mb-4">
        <div className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          打牌ごとの比較
        </div>
        <ul className="space-y-1">
          {sameShanten.map((e) => (
            <RankRow key={e.tile} e={e} picked={picked} optimal={problem.optimal} />
          ))}
          {worse.length > 0 && (
            <li className="pt-1 text-[11px] text-slate-400">
              ↓ 向聴が落ちる打牌（{worse.length}種）
            </li>
          )}
          {worse.map((e) => (
            <RankRow key={e.tile} e={e} picked={picked} optimal={problem.optimal} dim />
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow transition hover:bg-indigo-500 active:translate-y-0.5"
      >
        次の問題 →
      </button>
    </section>
  )
}

function RankRow({
  e,
  picked,
  optimal,
  dim,
}: {
  e: DiscardEval
  picked: number
  optimal: Set<number>
  dim?: boolean
}) {
  const isOptimal = optimal.has(e.tile)
  const isPicked = e.tile === picked
  return (
    <li
      className={[
        'flex items-center gap-3 rounded-lg px-2 py-1.5',
        isPicked ? 'bg-amber-50 dark:bg-amber-900/20' : '',
        dim ? 'opacity-60' : '',
      ].join(' ')}
    >
      <Tile tile={e.tile} size="sm" correct={isOptimal} wrong={isPicked && !isOptimal} />
      <span className="w-16 text-xs tabular-nums text-slate-500 dark:text-slate-400">
        {SHANTEN_LABEL(e.shanten)}
      </span>
      <div className="flex-1">
        <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className={isOptimal ? 'h-full bg-emerald-500' : 'h-full bg-indigo-400'}
            style={{ width: `${Math.min(100, (e.ukeire.count / 60) * 100)}%` }}
          />
        </div>
      </div>
      <span className="w-12 text-right text-xs font-medium tabular-nums">
        {e.ukeire.count}枚
      </span>
      {isPicked && <span className="text-[10px] text-amber-600 dark:text-amber-400">選択</span>}
    </li>
  )
}
