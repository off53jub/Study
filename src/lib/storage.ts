import type { Progress, ExamResult } from '../types'

const PROGRESS_KEY = 'sg2.progress.v1'
const EXAM_KEY = 'sg2.exams.v1'
const THEME_KEY = 'sg2.theme.v1'

export const emptyProgress = (): Progress => ({
  history: {},
  bookmarks: [],
  wrongQueue: [],
  studyDays: [],
  totalAnswered: 0,
  totalCorrect: 0,
})

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Partial<Progress>
    // 後方互換のためのマージ
    return { ...emptyProgress(), ...parsed }
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p))
  } catch {
    // 容量超過等は無視
  }
}

export function loadExams(): ExamResult[] {
  try {
    const raw = localStorage.getItem(EXAM_KEY)
    if (!raw) return []
    return JSON.parse(raw) as ExamResult[]
  } catch {
    return []
  }
}

export function saveExams(list: ExamResult[]): void {
  try {
    localStorage.setItem(EXAM_KEY, JSON.stringify(list))
  } catch {
    // 無視
  }
}

export type Theme = 'light' | 'dark'

export function loadTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  // システム設定に追従
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function saveTheme(t: Theme): void {
  localStorage.setItem(THEME_KEY, t)
}

export function clearAll(): void {
  localStorage.removeItem(PROGRESS_KEY)
  localStorage.removeItem(EXAM_KEY)
}
