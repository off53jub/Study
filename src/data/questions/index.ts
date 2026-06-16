import type { Question, CategoryId } from '../../types'
import { lawQuestions } from './law'
import { assocQuestions } from './assoc'
import { exchangeQuestions } from './exchange'
import { stockQuestions } from './stock'
import { bondQuestions } from './bond'
import { fundQuestions } from './fund'
import { marketQuestions } from './market'
import { companyQuestions } from './company'
import { economyQuestions } from './economy'
import { financialQuestions } from './financial'
import { taxQuestions } from './tax'
import { salesQuestions } from './sales'

const rawQuestions: Question[] = [
  ...lawQuestions,
  ...assocQuestions,
  ...exchangeQuestions,
  ...stockQuestions,
  ...bondQuestions,
  ...fundQuestions,
  ...marketQuestions,
  ...companyQuestions,
  ...economyQuestions,
  ...financialQuestions,
  ...taxQuestions,
  ...salesQuestions,
]

// ID の重複を排除（万一の衝突に備える）。最初に出現したものを優先。
const seen = new Set<string>()
export const ALL_QUESTIONS: Question[] = rawQuestions.filter((q) => {
  if (seen.has(q.id)) return false
  seen.add(q.id)
  return true
})

/** カテゴリ別にグルーピングした問題マップ */
export const QUESTIONS_BY_CATEGORY: Record<CategoryId, Question[]> =
  ALL_QUESTIONS.reduce(
    (acc, q) => {
      ;(acc[q.category] ??= []).push(q)
      return acc
    },
    {} as Record<CategoryId, Question[]>,
  )

/** id から問題を引く */
export const QUESTION_MAP: Record<string, Question> = ALL_QUESTIONS.reduce(
  (acc, q) => {
    acc[q.id] = q
    return acc
  },
  {} as Record<string, Question>,
)

export function questionsForCategory(id: CategoryId): Question[] {
  return QUESTIONS_BY_CATEGORY[id] ?? []
}

export const TOTAL_QUESTIONS = ALL_QUESTIONS.length
