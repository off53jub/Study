/** 配列をシャッフル（Fisher–Yates、非破壊） */
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 配列から先頭 n 件を取り出す（シャッフル後） */
export function sample<T>(arr: readonly T[], n: number): T[] {
  return shuffle(arr).slice(0, n)
}

/** YYYY-MM-DD 形式の今日の日付（ローカル） */
export function todayStr(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 秒を mm:ss / h:mm:ss に整形 */
export function formatTime(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec))
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

/** 連続学習日数（今日 or 昨日を起点に連続している日数）を計算 */
export function calcStreak(studyDays: string[]): number {
  if (studyDays.length === 0) return 0
  const set = new Set(studyDays)
  const oneDay = 86400000
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // 起点：今日学習済みなら今日、そうでなければ昨日から数える
  let cursor = new Date(today)
  if (!set.has(todayStr(cursor))) {
    cursor = new Date(today.getTime() - oneDay)
    if (!set.has(todayStr(cursor))) return 0
  }

  let streak = 0
  while (set.has(todayStr(cursor))) {
    streak++
    cursor = new Date(cursor.getTime() - oneDay)
  }
  return streak
}

/** 正答率（%、小数1桁） */
export function pct(correct: number, total: number): number {
  if (total === 0) return 0
  return Math.round((correct / total) * 1000) / 10
}

/**
 * Tailwind のパージ対策として、カテゴリのアクセント色ごとに
 * 完全なクラス名を静的に保持する。
 */
export const ACCENT_CLASSES: Record<
  string,
  { bg: string; bgSoft: string; text: string; border: string; ring: string; gradient: string }
> = {
  indigo: {
    bg: 'bg-indigo-600',
    bgSoft: 'bg-indigo-50 dark:bg-indigo-950/40',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-200 dark:border-indigo-800',
    ring: 'ring-indigo-500',
    gradient: 'from-indigo-500 to-indigo-700',
  },
  violet: {
    bg: 'bg-violet-600',
    bgSoft: 'bg-violet-50 dark:bg-violet-950/40',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-200 dark:border-violet-800',
    ring: 'ring-violet-500',
    gradient: 'from-violet-500 to-violet-700',
  },
  purple: {
    bg: 'bg-purple-600',
    bgSoft: 'bg-purple-50 dark:bg-purple-950/40',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-800',
    ring: 'ring-purple-500',
    gradient: 'from-purple-500 to-purple-700',
  },
  blue: {
    bg: 'bg-blue-600',
    bgSoft: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800',
    ring: 'ring-blue-500',
    gradient: 'from-blue-500 to-blue-700',
  },
  sky: {
    bg: 'bg-sky-600',
    bgSoft: 'bg-sky-50 dark:bg-sky-950/40',
    text: 'text-sky-700 dark:text-sky-300',
    border: 'border-sky-200 dark:border-sky-800',
    ring: 'ring-sky-500',
    gradient: 'from-sky-500 to-sky-700',
  },
  cyan: {
    bg: 'bg-cyan-600',
    bgSoft: 'bg-cyan-50 dark:bg-cyan-950/40',
    text: 'text-cyan-700 dark:text-cyan-300',
    border: 'border-cyan-200 dark:border-cyan-800',
    ring: 'ring-cyan-500',
    gradient: 'from-cyan-500 to-cyan-700',
  },
  teal: {
    bg: 'bg-teal-600',
    bgSoft: 'bg-teal-50 dark:bg-teal-950/40',
    text: 'text-teal-700 dark:text-teal-300',
    border: 'border-teal-200 dark:border-teal-800',
    ring: 'ring-teal-500',
    gradient: 'from-teal-500 to-teal-700',
  },
  emerald: {
    bg: 'bg-emerald-600',
    bgSoft: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
    ring: 'ring-emerald-500',
    gradient: 'from-emerald-500 to-emerald-700',
  },
  green: {
    bg: 'bg-green-600',
    bgSoft: 'bg-green-50 dark:bg-green-950/40',
    text: 'text-green-700 dark:text-green-300',
    border: 'border-green-200 dark:border-green-800',
    ring: 'ring-green-500',
    gradient: 'from-green-500 to-green-700',
  },
  lime: {
    bg: 'bg-lime-600',
    bgSoft: 'bg-lime-50 dark:bg-lime-950/40',
    text: 'text-lime-700 dark:text-lime-300',
    border: 'border-lime-200 dark:border-lime-800',
    ring: 'ring-lime-500',
    gradient: 'from-lime-500 to-lime-700',
  },
  amber: {
    bg: 'bg-amber-600',
    bgSoft: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    ring: 'ring-amber-500',
    gradient: 'from-amber-500 to-amber-700',
  },
  orange: {
    bg: 'bg-orange-600',
    bgSoft: 'bg-orange-50 dark:bg-orange-950/40',
    text: 'text-orange-700 dark:text-orange-300',
    border: 'border-orange-200 dark:border-orange-800',
    ring: 'ring-orange-500',
    gradient: 'from-orange-500 to-orange-700',
  },
}

export function accent(name: string) {
  return ACCENT_CLASSES[name] ?? ACCENT_CLASSES.indigo
}
