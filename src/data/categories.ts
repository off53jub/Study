import type { CategoryMeta, CategoryId } from '../types'

/** 試験科目（出題分野）の一覧とメタ情報 */
export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'law',
    name: '金融商品取引法',
    group: '法令・諸規則',
    description: '金商法の目的・規制、業者規制、不公正取引の禁止など',
    accent: 'indigo',
    emoji: '⚖️',
  },
  {
    id: 'assoc',
    name: '協会定款・諸規則',
    group: '法令・諸規則',
    description: '日本証券業協会の自主規制規則',
    accent: 'violet',
    emoji: '🏛️',
  },
  {
    id: 'exchange',
    name: '取引所定款・諸規則',
    group: '法令・諸規則',
    description: '金融商品取引所の規則・売買制度',
    accent: 'purple',
    emoji: '🏦',
  },
  {
    id: 'stock',
    name: '株式業務',
    group: '商品業務',
    description: '株式の売買、注文方法、各種利回り計算',
    accent: 'blue',
    emoji: '📈',
  },
  {
    id: 'bond',
    name: '債券業務',
    group: '商品業務',
    description: '債券の種類、利回り計算、経過利子',
    accent: 'sky',
    emoji: '🧾',
  },
  {
    id: 'fund',
    name: '投資信託・投資法人',
    group: '商品業務',
    description: '投資信託の仕組み・種類、ディスクロージャー',
    accent: 'cyan',
    emoji: '💹',
  },
  {
    id: 'market',
    name: '証券市場の基礎知識',
    group: '関連科目',
    description: '証券市場の役割、発行・流通市場',
    accent: 'teal',
    emoji: '🌐',
  },
  {
    id: 'company',
    name: '株式会社法概論',
    group: '関連科目',
    description: '株式会社の機関、株式・社債、設立',
    accent: 'emerald',
    emoji: '🏢',
  },
  {
    id: 'economy',
    name: '経済・金融・財政の常識',
    group: '関連科目',
    description: 'GDP、景気指標、金融政策、財政',
    accent: 'green',
    emoji: '🪙',
  },
  {
    id: 'financial',
    name: '財務諸表と企業分析',
    group: '関連科目',
    description: '財務諸表の読み方、各種経営分析指標',
    accent: 'lime',
    emoji: '📊',
  },
  {
    id: 'tax',
    name: '証券税制',
    group: '関連科目',
    description: '株式・配当・債券の課税、NISA',
    accent: 'amber',
    emoji: '🧮',
  },
  {
    id: 'sales',
    name: 'セールス業務',
    group: '関連科目',
    description: '顧客本位の業務運営、適合性の原則',
    accent: 'orange',
    emoji: '🤝',
  },
]

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = c
    return acc
  },
  {} as Record<CategoryId, CategoryMeta>,
)

export const CATEGORY_GROUPS = ['法令・諸規則', '商品業務', '関連科目'] as const
