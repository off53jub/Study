import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Question, ExamResult } from '../types'
import type { ProgressApi } from '../hooks/useProgress'
import { ALL_QUESTIONS } from '../data/questions'
import { sample, formatTime } from '../lib/utils'
import { CATEGORY_MAP } from '../data/categories'
import { QuestionView } from './QuestionView'
import { Button, Card, ProgressBar } from './ui'

// 本番形式: ○✕ 50問 × 2点 + 五肢選択 20問 × 10点 = 300点満点
const OX_COUNT = 50
const CHOICE_COUNT = 20
const OX_POINT = 2
const CHOICE_POINT = 10
const MAX_SCORE = OX_COUNT * OX_POINT + CHOICE_COUNT * CHOICE_POINT // 300
const PASS_SCORE = Math.ceil(MAX_SCORE * 0.7) // 210
const EXAM_SECONDS = 120 * 60 // 120分

interface Props {
  api: ProgressApi
  onExit: () => void
  onShowHistory?: () => void
}

type Phase = 'intro' | 'running' | 'result'

function buildExam(): Question[] {
  const ox = ALL_QUESTIONS.filter((q) => q.type === 'ox')
  const choice = ALL_QUESTIONS.filter((q) => q.type === 'choice')
  // 不足する場合は重複を許して埋める（問題数が十分なら通常は発生しない）
  const pickedOx = sample(ox, Math.min(OX_COUNT, ox.length))
  const pickedChoice = sample(choice, Math.min(CHOICE_COUNT, choice.length))
  return [...pickedOx, ...pickedChoice]
}

export function Exam({ api, onExit, onShowHistory }: Props) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [index, setIndex] = useState(0)
  const [remaining, setRemaining] = useState(EXAM_SECONDS)
  const [result, setResult] = useState<ExamResult | null>(null)
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)
  const [reviewMode, setReviewMode] = useState(false)
  const startRef = useRef<number>(0)

  const submit = useCallback(() => {
    let oxCorrect = 0
    let choiceCorrect = 0
    let score = 0
    for (const q of questions) {
      const sel = answers[q.id]
      const correct = sel === q.answer
      api.recordAnswer(q.id, correct)
      if (q.type === 'ox') {
        if (correct) {
          oxCorrect++
          score += OX_POINT
        }
      } else {
        if (correct) {
          choiceCorrect++
          score += CHOICE_POINT
        }
      }
    }
    const durationSec = Math.round((Date.now() - startRef.current) / 1000)
    const res: ExamResult = {
      id: `exam-${Date.now()}`,
      date: Date.now(),
      oxCorrect,
      oxTotal: questions.filter((q) => q.type === 'ox').length,
      choiceCorrect,
      choiceTotal: questions.filter((q) => q.type === 'choice').length,
      score,
      maxScore: MAX_SCORE,
      passed: score >= PASS_SCORE,
      durationSec,
    }
    setResult(res)
    api.addExamResult(res)
    setPhase('result')
    setShowSubmitConfirm(false)
  }, [questions, answers, api])

  // タイマー
  useEffect(() => {
    if (phase !== 'running') return
    const timer = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(timer)
          submit()
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [phase, submit])

  const start = () => {
    const q = buildExam()
    setQuestions(q)
    setAnswers({})
    setIndex(0)
    setRemaining(EXAM_SECONDS)
    setResult(null)
    startRef.current = Date.now()
    setPhase('running')
  }

  const answeredCount = Object.keys(answers).length

  // ---- イントロ ----
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <TopBar title="模擬試験" onExit={onExit} />
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-brand-600 to-indigo-800 p-6 text-white">
            <h2 className="text-xl font-bold">本番形式の模擬試験</h2>
            <p className="mt-1 text-sm opacity-90">
              実際の二種外務員資格試験と同じ配点・問題数で実力を確認できます。
            </p>
          </div>
          <div className="space-y-4 p-6">
            <div className="grid grid-cols-2 gap-3 text-center">
              <InfoBox label="出題数" value={`${OX_COUNT + CHOICE_COUNT}問`} />
              <InfoBox label="制限時間" value="120分" />
              <InfoBox label="満点" value={`${MAX_SCORE}点`} />
              <InfoBox label="合格基準" value={`${PASS_SCORE}点 (70%)`} />
            </div>
            <ul className="space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
              <li>・○✕問題 {OX_COUNT}問（各{OX_POINT}点 = {OX_COUNT * OX_POINT}点）</li>
              <li>・五肢選択問題 {CHOICE_COUNT}問（各{CHOICE_POINT}点 = {CHOICE_COUNT * CHOICE_POINT}点）</li>
              <li>・問題は全分野からランダムに出題されます</li>
              <li>・時間切れになると自動的に採点されます</li>
            </ul>
            <Button className="w-full py-3 text-base" onClick={start}>
              模擬試験を開始する
            </Button>
            {onShowHistory && api.exams.length > 0 && (
              <button
                onClick={onShowHistory}
                className="w-full text-center text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                これまでの受験履歴を見る（{api.exams.length}回）
              </button>
            )}
          </div>
        </Card>
      </div>
    )
  }

  // ---- 結果 ----
  if (phase === 'result' && result) {
    if (reviewMode) {
      return (
        <ExamReview
          questions={questions}
          answers={answers}
          onBack={() => setReviewMode(false)}
        />
      )
    }
    const rate = Math.round((result.score / result.maxScore) * 100)
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <TopBar title="模擬試験 結果" onExit={onExit} />
        <Card className="overflow-hidden">
          <div
            className={`p-7 text-center text-white ${
              result.passed
                ? 'bg-gradient-to-br from-emerald-500 to-emerald-700'
                : 'bg-gradient-to-br from-rose-500 to-rose-700'
            }`}
          >
            <div className="text-5xl">{result.passed ? '🎉' : '📚'}</div>
            <div className="mt-2 text-2xl font-extrabold">
              {result.passed ? '合格基準達成！' : '合格まであと少し'}
            </div>
            <div className="mt-3 text-5xl font-extrabold tabular-nums">
              {result.score}
              <span className="text-2xl font-bold opacity-80">/{result.maxScore}点</span>
            </div>
            <div className="mt-1 text-sm opacity-90">得点率 {rate}%（合格 {PASS_SCORE}点）</div>
          </div>
          <div className="space-y-4 p-6">
            <div className="grid grid-cols-2 gap-3">
              <ScoreBox
                label="○✕問題"
                correct={result.oxCorrect}
                total={result.oxTotal}
                points={result.oxCorrect * OX_POINT}
              />
              <ScoreBox
                label="五肢選択"
                correct={result.choiceCorrect}
                total={result.choiceTotal}
                points={result.choiceCorrect * CHOICE_POINT}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm dark:bg-slate-800/50">
              <span className="text-slate-500">所要時間</span>
              <span className="font-semibold tabular-nums">{formatTime(result.durationSec)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setReviewMode(true)}>
                解答を確認する
              </Button>
              <Button onClick={start}>もう一度挑戦</Button>
            </div>
            <Button variant="ghost" className="w-full" onClick={onExit}>
              ホームへ戻る
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  // ---- 試験中 ----
  const current = questions[index]
  const lowTime = remaining <= 5 * 60

  return (
    <div className="mx-auto max-w-2xl px-4 py-4">
      {/* タイマーバー */}
      <div className="sticky top-0 z-10 -mx-4 mb-4 border-b border-slate-200 bg-slate-100/90 px-4 py-2.5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowSubmitConfirm(true)}
            className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            中断・採点
          </button>
          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold tabular-nums ${
              lowTime
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                : 'bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M12 7v5l3 2" />
            </svg>
            {formatTime(remaining)}
          </div>
          <span className="text-sm font-medium tabular-nums text-slate-500">
            {answeredCount}/{questions.length}
          </span>
        </div>
        <ProgressBar value={(answeredCount / questions.length) * 100} className="mt-2 h-1.5" />
      </div>

      <Card className="p-5">
        <QuestionView
          question={current}
          selected={answers[current.id] ?? null}
          revealed={false}
          onSelect={(i) => setAnswers((a) => ({ ...a, [current.id]: i }))}
          indexLabel={`${index + 1} / ${questions.length}`}
        />
        <div className="mt-5 flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
          >
            ← 前へ
          </Button>
          {index + 1 < questions.length ? (
            <Button className="flex-1" onClick={() => setIndex((i) => i + 1)}>
              次へ →
            </Button>
          ) : (
            <Button className="flex-1" variant="danger" onClick={() => setShowSubmitConfirm(true)}>
              採点する
            </Button>
          )}
        </div>
      </Card>

      {/* 問題ナビゲーター */}
      <Card className="mt-4 p-4">
        <div className="mb-2 text-xs font-semibold text-slate-500">問題一覧（タップで移動）</div>
        <div className="grid grid-cols-10 gap-1.5">
          {questions.map((q, i) => {
            const isAnswered = answers[q.id] !== undefined
            const isCurrent = i === index
            return (
              <button
                key={q.id}
                onClick={() => setIndex(i)}
                className={`aspect-square rounded-md text-xs font-bold tabular-nums transition-colors ${
                  isCurrent
                    ? 'bg-brand-600 text-white ring-2 ring-brand-300'
                    : isAnswered
                      ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                }`}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      </Card>

      {/* 採点確認モーダル */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <Card className="w-full max-w-sm p-6 animate-fade-in">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">採点しますか？</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {answeredCount < questions.length
                ? `未解答の問題が ${questions.length - answeredCount} 問あります。`
                : '全問解答済みです。'}
              採点後は解答を変更できません。
            </p>
            <div className="mt-5 flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowSubmitConfirm(false)}>
                続ける
              </Button>
              <Button variant="danger" className="flex-1" onClick={submit}>
                採点する
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

function ExamReview({
  questions,
  answers,
  onBack,
}: {
  questions: Question[]
  answers: Record<string, number>
  onBack: () => void
}) {
  const ordered = useMemo(() => questions, [questions])
  const [filter, setFilter] = useState<'all' | 'wrong'>('all')
  const shown = ordered.filter((q) =>
    filter === 'all' ? true : answers[q.id] !== q.answer,
  )
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
          aria-label="戻る"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">解答の確認</h1>
        <div className="ml-auto flex rounded-lg bg-slate-200 p-0.5 dark:bg-slate-800">
          {(['all', 'wrong'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                filter === f
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500'
              }`}
            >
              {f === 'all' ? 'すべて' : '不正解のみ'}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {shown.map((q, i) => (
          <Card key={q.id} className="p-5">
            <div className="mb-1 text-xs font-semibold text-slate-400">
              {CATEGORY_MAP[q.category].name}
            </div>
            <QuestionView
              question={q}
              selected={answers[q.id] ?? null}
              revealed
              onSelect={() => {}}
              locked
              indexLabel={`#${i + 1}`}
            />
          </Card>
        ))}
        {shown.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-500">
            不正解の問題はありません。お見事です！🎉
          </Card>
        )}
      </div>
      <Button variant="secondary" className="mt-4 w-full" onClick={onBack}>
        結果に戻る
      </Button>
    </div>
  )
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  )
}

function ScoreBox({
  label,
  correct,
  total,
  points,
}: {
  label: string
  correct: number
  total: number
  points: number
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800/50">
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums text-slate-800 dark:text-slate-100">
        {correct}
        <span className="text-base text-slate-400">/{total}</span>
      </div>
      <div className="text-xs text-brand-600 dark:text-brand-400">{points}点</div>
    </div>
  )
}

function TopBar({ title, onExit }: { title: string; onExit: () => void }) {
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
