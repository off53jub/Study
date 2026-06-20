// 向聴数（シャンテン）と受け入れ枚数の計算
//
// - calcShanten: 通常形・七対子・国士無双の最小向聴数
// - ukeire: 13 枚手牌から、向聴数を進める有効牌とその合計枚数
// - bestDiscards: 14 枚手牌から各打牌を評価してランク付け

import { TILE_KINDS, isSuited, isTerminalOrHonor } from './tiles'

/** 通常形（4 面子 + 1 雀頭）の向聴数 */
export function normalShanten(counts: number[]): number {
  const c = counts.slice()
  let best = 8

  // 雀頭を固定せず DFS で全分解を試し、最小向聴を求める
  const dfs = (i: number, melds: number, taatsu: number, hasPair: boolean): void => {
    let idx = i
    while (idx < TILE_KINDS && c[idx] === 0) idx++
    if (idx === TILE_KINDS) {
      const sh = leafShanten(melds, taatsu, hasPair)
      if (sh < best) best = sh
      return
    }

    // 刻子
    if (c[idx] >= 3) {
      c[idx] -= 3
      dfs(idx, melds + 1, taatsu, hasPair)
      c[idx] += 3
    }

    // 順子（数牌のみ・同色内）
    if (isSuited(idx) && idx % 9 <= 6 && c[idx + 1] > 0 && c[idx + 2] > 0) {
      c[idx]--
      c[idx + 1]--
      c[idx + 2]--
      dfs(idx, melds + 1, taatsu, hasPair)
      c[idx]++
      c[idx + 1]++
      c[idx + 2]++
    }

    // 対子
    if (c[idx] >= 2) {
      if (!hasPair) {
        c[idx] -= 2
        dfs(idx, melds, taatsu, true) // 雀頭として確保
        c[idx] += 2
      }
      c[idx] -= 2
      dfs(idx, melds, taatsu + 1, hasPair) // 塔子（刻子待ち）として
      c[idx] += 2
    }

    // 両面・嵌張塔子（数牌のみ）
    if (isSuited(idx) && idx % 9 <= 7 && c[idx + 1] > 0) {
      c[idx]--
      c[idx + 1]--
      dfs(idx, melds, taatsu + 1, hasPair)
      c[idx]++
      c[idx + 1]++
    }
    if (isSuited(idx) && idx % 9 <= 6 && c[idx + 2] > 0) {
      c[idx]--
      c[idx + 2]--
      dfs(idx, melds, taatsu + 1, hasPair)
      c[idx]++
      c[idx + 2]++
    }

    // この牌を浮き牌として 1 枚捨てて進む
    c[idx]--
    dfs(idx, melds, taatsu, hasPair)
    c[idx]++
  }

  dfs(0, 0, 0, false)
  return best
}

/** 面子数・塔子数・雀頭有無から向聴数を算出 */
function leafShanten(melds: number, taatsu: number, hasPair: boolean): number {
  let t = taatsu
  // 面子 + 塔子は最大 4 ブロックまで（雀頭は別枠）
  if (melds + t > 4) t = 4 - melds
  if (t < 0) t = 0
  return 8 - 2 * melds - t - (hasPair ? 1 : 0)
}

/** 七対子の向聴数（13 枚前提） */
export function chiitoitsuShanten(counts: number[]): number {
  let pairs = 0
  let kinds = 0
  for (let i = 0; i < TILE_KINDS; i++) {
    if (counts[i] >= 1) kinds++
    if (counts[i] >= 2) pairs++
  }
  let sh = 6 - pairs
  if (kinds < 7) sh += 7 - kinds // 種類が足りないぶんの補正
  return sh
}

/** 国士無双の向聴数（13 枚前提） */
export function kokushiShanten(counts: number[]): number {
  let kinds = 0
  let hasPair = false
  for (let i = 0; i < TILE_KINDS; i++) {
    if (!isTerminalOrHonor(i)) continue
    if (counts[i] >= 1) kinds++
    if (counts[i] >= 2) hasPair = true
  }
  return 13 - kinds - (hasPair ? 1 : 0)
}

/** 通常形・七対子・国士の最小向聴数 */
export function calcShanten(counts: number[]): number {
  return Math.min(normalShanten(counts), chiitoitsuShanten(counts), kokushiShanten(counts))
}

export interface UkeireResult {
  /** 有効牌のインデックス一覧 */
  tiles: number[]
  /** 有効牌の合計枚数（場に残っている最大枚数 = 4 - 手牌内枚数 の総和） */
  count: number
}

/**
 * 13 枚手牌の受け入れを計算する。
 * 各牌を 1 枚加えて向聴数が下がるものを有効牌とし、その残り枚数を合計する。
 */
export function ukeire(counts: number[]): UkeireResult {
  const current = calcShanten(counts)
  const tiles: number[] = []
  let count = 0
  for (let i = 0; i < TILE_KINDS; i++) {
    if (counts[i] >= 4) continue
    counts[i]++
    const sh = calcShanten(counts)
    counts[i]--
    if (sh < current) {
      tiles.push(i)
      count += 4 - counts[i]
    }
  }
  return { tiles, count }
}

export interface DiscardEval {
  /** 切る牌 */
  tile: number
  /** 切った後（13 枚）の向聴数 */
  shanten: number
  /** 切った後の受け入れ */
  ukeire: UkeireResult
}

/**
 * 14 枚手牌から、各打牌候補を評価してランク付けする。
 * 向聴数が小さい順、次に受け入れ枚数が多い順に並べる。
 */
export function bestDiscards(counts: number[]): DiscardEval[] {
  const evals: DiscardEval[] = []
  for (let i = 0; i < TILE_KINDS; i++) {
    if (counts[i] === 0) continue
    counts[i]--
    const shanten = calcShanten(counts)
    const uk = ukeire(counts)
    counts[i]++
    evals.push({ tile: i, shanten, ukeire: uk })
  }
  evals.sort((a, b) => {
    if (a.shanten !== b.shanten) return a.shanten - b.shanten
    if (a.ukeire.count !== b.ukeire.count) return b.ukeire.count - a.ukeire.count
    return a.tile - b.tile
  })
  return evals
}

/** 最善打（最小向聴かつ最大受け入れ）の牌インデックス集合 */
export function optimalDiscardTiles(evals: DiscardEval[]): Set<number> {
  const set = new Set<number>()
  if (evals.length === 0) return set
  const top = evals[0]
  for (const e of evals) {
    if (e.shanten === top.shanten && e.ukeire.count === top.ukeire.count) {
      set.add(e.tile)
    }
  }
  return set
}
