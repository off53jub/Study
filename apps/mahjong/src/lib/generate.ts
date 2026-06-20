// 「何切る」問題の自動生成
//
// 山から 14 枚を引き、目標の向聴数に収まり、かつ打牌の選択に意味がある
// （最善打とそれ以外で受け入れ枚数に差がある）手牌だけを採用する。

import { TILE_KINDS } from './tiles'
import { bestDiscards, calcShanten, optimalDiscardTiles, type DiscardEval } from './shanten'

export type Difficulty = 'easy' | 'normal' | 'hard'

export interface Problem {
  /** 14 枚の手牌（counts 配列） */
  hand: number[]
  /** ツモ牌（最後に引いた 1 枚）。手牌に含まれる。 */
  drawn: number
  /** 全打牌候補の評価（向聴・受け入れ順） */
  evals: DiscardEval[]
  /** 最善打の牌集合 */
  optimal: Set<number>
  /** 手牌全体（打牌前）の向聴数 */
  shanten: number
}

/** 難易度ごとの目標向聴数（14 枚を 1 枚切った後の最小向聴） */
const SHANTEN_RANGE: Record<Difficulty, [number, number]> = {
  easy: [0, 1], // テンパイ〜1向聴
  normal: [1, 2], // 1〜2向聴
  hard: [2, 3], // 2〜3向聴
}

function makeWall(): number[] {
  const wall: number[] = []
  for (let i = 0; i < TILE_KINDS; i++) {
    for (let c = 0; c < 4; c++) wall.push(i)
  }
  return wall
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * 指定難易度の「何切る」問題を 1 問生成する。
 * 条件を満たす手牌が出るまで山引きを繰り返す（通常は数回〜数十回で成立）。
 */
export function generateProblem(difficulty: Difficulty): Problem {
  const [minSh, maxSh] = SHANTEN_RANGE[difficulty]

  for (let attempt = 0; attempt < 600; attempt++) {
    const wall = shuffle(makeWall())
    const hand = new Array<number>(TILE_KINDS).fill(0)
    for (let i = 0; i < 14; i++) hand[wall[i]]++
    const drawn = wall[13]

    // 14 枚手牌のシャンテン = 最善打後（13 枚）の最小シャンテンと一致する。
    // 重い bestDiscards を回す前に、この 1 回の計算で範囲外を高速に弾く。
    const bestSh = calcShanten(hand)
    if (bestSh < minSh || bestSh > maxSh) continue

    const evals = bestDiscards(hand)
    const optimal = optimalDiscardTiles(evals)

    // 「全部の打牌が同じ価値」だと問題にならないので、
    // 最善打と最も差のある打牌で受け入れに開きがあることを要求する。
    const worstSameShanten = [...evals].reverse().find((e) => e.shanten === bestSh)
    const meaningful =
      optimal.size <= 3 && // 最善が広すぎない
      worstSameShanten !== undefined &&
      evals[0].ukeire.count - worstSameShanten.ukeire.count >= 4

    if (!meaningful) continue

    return {
      hand,
      drawn,
      evals,
      optimal,
      shanten: calcShanten(hand),
    }
  }

  // 保険: 条件を緩めて最後にもう一度（ほぼ到達しない）
  const wall = shuffle(makeWall())
  const hand = new Array<number>(TILE_KINDS).fill(0)
  for (let i = 0; i < 14; i++) hand[wall[i]]++
  const evals = bestDiscards(hand)
  return {
    hand,
    drawn: wall[13],
    evals,
    optimal: optimalDiscardTiles(evals),
    shanten: calcShanten(hand),
  }
}
