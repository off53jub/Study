// 麻雀牌の基本定義とユーティリティ
//
// 牌は 0〜33 のインデックスで表す（34 種）。
//   0- 8 : 萬子 1m〜9m
//   9-17 : 筒子 1p〜9p
//  18-26 : 索子 1s〜9s
//  27-33 : 字牌 東(27) 南(28) 西(29) 北(30) 白(31) 發(32) 中(33)
//
// 手牌は長さ 34 の枚数配列（counts）として保持する。

export type Suit = 'm' | 'p' | 's' | 'z'

export const TILE_KINDS = 34
export const HONOR_START = 27

export const HONOR_LABELS = ['東', '南', '西', '北', '白', '發', '中'] as const

/** インデックスが数牌（萬・筒・索）かどうか */
export function isSuited(tile: number): boolean {
  return tile < HONOR_START
}

/** インデックスから 0..8 の数字位置（字牌は -1） */
export function rankInSuit(tile: number): number {
  return isSuited(tile) ? tile % 9 : -1
}

/** インデックスから牌種記号を得る */
export function suitOf(tile: number): Suit {
  if (tile < 9) return 'm'
  if (tile < 18) return 'p'
  if (tile < 27) return 's'
  return 'z'
}

/** 数牌の数字（1〜9）。字牌は 0。 */
export function numberOf(tile: number): number {
  return isSuited(tile) ? (tile % 9) + 1 : 0
}

/** 老頭牌・字牌（么九牌）かどうか */
export function isTerminalOrHonor(tile: number): boolean {
  if (!isSuited(tile)) return true
  const n = numberOf(tile)
  return n === 1 || n === 9
}

/** "123m 11z" のような表記を counts 配列に変換 */
export function parseHand(notation: string): number[] {
  const counts = new Array<number>(TILE_KINDS).fill(0)
  let digits: number[] = []
  for (const ch of notation) {
    if (ch >= '0' && ch <= '9') {
      digits.push(Number(ch))
    } else if (ch === 'm' || ch === 'p' || ch === 's' || ch === 'z') {
      const base = ch === 'm' ? 0 : ch === 'p' ? 9 : ch === 's' ? 18 : 27
      for (const d of digits) {
        if (ch === 'z') {
          if (d >= 1 && d <= 7) counts[base + d - 1]++
        } else if (d >= 1 && d <= 9) {
          counts[base + d - 1]++
        }
      }
      digits = []
    }
  }
  return counts
}

/** counts 配列を "123m456p11z" 表記へ */
export function formatHand(counts: number[]): string {
  const parts: string[] = []
  const suits: Array<[Suit, number]> = [
    ['m', 0],
    ['p', 9],
    ['s', 18],
    ['z', 27],
  ]
  for (const [suit, base] of suits) {
    const len = suit === 'z' ? 7 : 9
    let s = ''
    for (let i = 0; i < len; i++) {
      for (let c = 0; c < counts[base + i]; c++) s += String(i + 1)
    }
    if (s) parts.push(s + suit)
  }
  return parts.join('')
}

/** counts 配列を昇順の牌インデックス配列へ展開 */
export function toTileList(counts: number[]): number[] {
  const tiles: number[] = []
  for (let i = 0; i < TILE_KINDS; i++) {
    for (let c = 0; c < counts[i]; c++) tiles.push(i)
  }
  return tiles
}

/** 手牌の合計枚数 */
export function handSize(counts: number[]): number {
  let n = 0
  for (let i = 0; i < TILE_KINDS; i++) n += counts[i]
  return n
}
