// 証券外務員二種 学習アプリ — 型定義

/** 出題分野（試験の科目区分に対応） */
export type CategoryId =
  | 'law' // 金融商品取引法
  | 'assoc' // 協会定款・諸規則
  | 'exchange' // 取引所定款・諸規則
  | 'stock' // 株式業務
  | 'bond' // 債券業務
  | 'fund' // 投資信託・投資法人に関する業務
  | 'market' // 証券市場の基礎知識
  | 'company' // 株式会社法概論
  | 'economy' // 経済・金融・財政の常識
  | 'financial' // 財務諸表と企業分析
  | 'tax' // 証券税制
  | 'sales' // セールス業務

/** 出題形式 */
export type QuestionType = 'ox' | 'choice'

export interface Question {
  /** 一意なID（例: law-001） */
  id: string
  category: CategoryId
  type: QuestionType
  /** 問題文 */
  question: string
  /**
   * 選択肢。
   * - ox 形式: 未使用（○ = index 0 / × = index 1 として扱う）
   * - choice 形式: 5 つの選択肢
   */
  choices?: string[]
  /**
   * 正解のインデックス。
   * - ox 形式: 0 = ○（正しい） / 1 = ×（誤り）
   * - choice 形式: choices の正解インデックス（0〜4）
   */
  answer: number
  /** 解説 */
  explanation: string
}

/** 試験科目のメタ情報 */
export interface CategoryMeta {
  id: CategoryId
  /** 表示名 */
  name: string
  /** 大区分（法令・諸規則／商品業務／関連科目） */
  group: '法令・諸規則' | '商品業務' | '関連科目'
  /** 短い説明 */
  description: string
  /** 配色（Tailwind クラスの一部に使うキー） */
  accent: string
  /** アイコン絵文字 */
  emoji: string
}

/** 1 問の解答記録 */
export interface AnswerRecord {
  questionId: string
  /** 選択したインデックス */
  selected: number
  correct: boolean
  /** 解答日時（epoch ms） */
  answeredAt: number
}

/** 分野ごとの集計 */
export interface CategoryStat {
  attempted: number
  correct: number
}

/** 永続化する学習進捗 */
export interface Progress {
  /** questionId -> その問題の最新／累積記録 */
  history: Record<
    string,
    {
      attempts: number
      correct: number
      lastCorrect: boolean
      lastAnsweredAt: number
    }
  >
  /** ブックマークした questionId */
  bookmarks: string[]
  /** 直近で間違えた questionId（重複なし、新しい順） */
  wrongQueue: string[]
  /** 学習した日付（YYYY-MM-DD）の集合 */
  studyDays: string[]
  /** 累計解答数 */
  totalAnswered: number
  /** 累計正解数 */
  totalCorrect: number
}

/** 模擬試験の結果 */
export interface ExamResult {
  id: string
  date: number
  /** ○✕の正解数 */
  oxCorrect: number
  oxTotal: number
  /** 五肢選択の正解数 */
  choiceCorrect: number
  choiceTotal: number
  /** 得点（300点満点） */
  score: number
  maxScore: number
  passed: boolean
  /** 所要時間（秒） */
  durationSec: number
}

/** 画面（ビュー）種別 */
export type View =
  | { name: 'home' }
  | { name: 'categories' }
  | { name: 'quiz'; categoryId: CategoryId | 'all' | 'bookmarks' | 'wrong' }
  | { name: 'exam' }
  | { name: 'stats' }
  | { name: 'examHistory' }
