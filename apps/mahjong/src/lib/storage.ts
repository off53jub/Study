// 学習記録の永続化（localStorage）。サーバー送信は一切なし。

export type Theme = 'light' | 'dark'

export interface Stats {
  /** 解いた問題数 */
  total: number
  /** 最善打を選べた数 */
  correct: number
  /** 現在の連続正解数 */
  streak: number
  /** 連続正解の最高記録 */
  bestStreak: number
}

const STATS_KEY = 'mahjong-nanikiru:stats'
const THEME_KEY = 'mahjong-nanikiru:theme'
const DIFF_KEY = 'mahjong-nanikiru:difficulty'

export const emptyStats: Stats = { total: 0, correct: 0, streak: 0, bestStreak: 0 }

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY)
    if (!raw) return { ...emptyStats }
    const parsed = JSON.parse(raw) as Partial<Stats>
    return { ...emptyStats, ...parsed }
  } catch {
    return { ...emptyStats }
  }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch {
    // 保存不可（プライベートモード等）でも動作は継続
  }
}

export function loadTheme(): Theme {
  try {
    const raw = localStorage.getItem(THEME_KEY)
    if (raw === 'light' || raw === 'dark') return raw
  } catch {
    /* noop */
  }
  // 端末設定に追従
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* noop */
  }
}

export function loadDifficulty(): 'easy' | 'normal' | 'hard' {
  try {
    const raw = localStorage.getItem(DIFF_KEY)
    if (raw === 'easy' || raw === 'normal' || raw === 'hard') return raw
  } catch {
    /* noop */
  }
  return 'normal'
}

export function saveDifficulty(d: 'easy' | 'normal' | 'hard'): void {
  try {
    localStorage.setItem(DIFF_KEY, d)
  } catch {
    /* noop */
  }
}
