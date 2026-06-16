import { useEffect, useMemo, useState } from 'react'
import type { View, Question } from './types'
import { useProgress } from './hooks/useProgress'
import { loadTheme, saveTheme, type Theme } from './lib/storage'
import { ALL_QUESTIONS, questionsForCategory } from './data/questions'
import { CATEGORY_MAP } from './data/categories'
import { sample } from './lib/utils'
import { Home } from './components/Home'
import { CategorySelect } from './components/CategorySelect'
import { Quiz } from './components/Quiz'
import { Exam } from './components/Exam'
import { Stats } from './components/Stats'
import { ExamHistory } from './components/ExamHistory'

const RANDOM_QUIZ_SIZE = 30

export default function App() {
  const api = useProgress()
  const [view, setView] = useState<View>({ name: 'home' })
  const [theme, setTheme] = useState<Theme>(() => loadTheme())

  // テーマ適用
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
    saveTheme(theme)
  }, [theme])

  // 画面遷移時は最上部へスクロール
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  const navigate = (v: View) => setView(v)
  const goHome = () => setView({ name: 'home' })

  // クイズ用の問題プールとタイトルを構築
  const quizData = useMemo<{ questions: Question[]; title: string } | null>(() => {
    if (view.name !== 'quiz') return null
    const cid = view.categoryId
    if (cid === 'all') {
      return { questions: sample(ALL_QUESTIONS, RANDOM_QUIZ_SIZE), title: 'ランダム演習' }
    }
    if (cid === 'bookmarks') {
      const qs = api.progress.bookmarks
        .map((id) => ALL_QUESTIONS.find((q) => q.id === id))
        .filter((q): q is Question => Boolean(q))
      return { questions: qs, title: '⭐ ブックマーク' }
    }
    if (cid === 'wrong') {
      const qs = api.progress.wrongQueue
        .map((id) => ALL_QUESTIONS.find((q) => q.id === id))
        .filter((q): q is Question => Boolean(q))
      return { questions: qs, title: '🔁 間違えた問題' }
    }
    return { questions: questionsForCategory(cid), title: CATEGORY_MAP[cid].name }
  }, [view, api.progress.bookmarks, api.progress.wrongQueue])

  const showNav =
    view.name === 'home' ||
    view.name === 'categories' ||
    view.name === 'stats' ||
    view.name === 'examHistory'

  return (
    <div className="min-h-screen pb-[env(safe-area-inset-bottom)]">
      {/* テーマ切替（右上固定） */}
      {showNav && (
        <button
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-label="テーマ切替"
          className="fixed right-3 top-3 z-20 rounded-full bg-white/80 p-2 text-slate-600 shadow-sm ring-1 ring-slate-200 backdrop-blur hover:text-slate-900 dark:bg-slate-800/80 dark:text-slate-300 dark:ring-slate-700"
        >
          {theme === 'dark' ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5" />
              <path strokeLinecap="round" d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
            </svg>
          )}
        </button>
      )}

      <main>
        {view.name === 'home' && <Home api={api} navigate={navigate} />}
        {view.name === 'categories' && (
          <CategorySelect api={api} navigate={navigate} onBack={goHome} />
        )}
        {view.name === 'quiz' && quizData && (
          <Quiz
            key={JSON.stringify(view)}
            questions={quizData.questions}
            title={quizData.title}
            api={api}
            onExit={goHome}
          />
        )}
        {view.name === 'exam' && (
          <Exam
            api={api}
            onExit={goHome}
            onShowHistory={() => setView({ name: 'examHistory' })}
          />
        )}
        {view.name === 'stats' && <Stats api={api} />}
        {view.name === 'examHistory' && <ExamHistory api={api} onBack={goHome} />}
      </main>

      {/* ボトムナビ */}
      {showNav && (
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
            <NavButton
              active={view.name === 'home'}
              label="ホーム"
              onClick={() => setView({ name: 'home' })}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 11l9-8 9 8M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10" />
              }
            />
            <NavButton
              active={view.name === 'categories'}
              label="演習"
              onClick={() => setView({ name: 'categories' })}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
              }
            />
            <NavButton
              active={view.name === 'examHistory'}
              label="模試"
              onClick={() => setView({ name: 'exam' })}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              }
            />
            <NavButton
              active={view.name === 'stats'}
              label="統計"
              onClick={() => setView({ name: 'stats' })}
              icon={
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V5m4 14v-8m4 8V9m4 10v-6m4 6V7" />
              }
            />
          </div>
        </nav>
      )}
    </div>
  )
}

function NavButton({
  active,
  label,
  onClick,
  icon,
}: {
  active: boolean
  label: string
  onClick: () => void
  icon: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors ${
        active
          ? 'text-brand-600 dark:text-brand-400'
          : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
        {icon}
      </svg>
      {label}
    </button>
  )
}
