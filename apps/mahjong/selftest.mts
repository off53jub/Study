import { parseHand, formatHand, handSize } from './src/lib/tiles'
import { calcShanten, normalShanten, chiitoitsuShanten, kokushiShanten, ukeire, bestDiscards } from './src/lib/shanten'

let pass = 0
let fail = 0
function eq(label: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (ok) pass++
  else {
    fail++
    console.log(`FAIL ${label}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`)
  }
}

// --- 向聴数 (13枚) ---
// 完成形は和了(=向聴-1相当)。13枚テンパイは 0。
eq('tenpai 123456789m 11p 23p', calcShanten(parseHand('123456789m1123p')), 0)
// 123m456m789m + 11p(雀頭) + 13p(嵌張) は実はテンパイ
eq('tenpai-by-kanchan', calcShanten(parseHand('123456789m11p13p')), 0)
// 実際の1向聴例(13枚): 123m 456m 99m + 24p 68p(二嵌張) + 1s(浮き)
eq('1-shanten real', calcShanten(parseHand('12345699m2468p1s')), 1)
// 国士13面相当 (13種そろい1枚対子なし=テンパイ)
eq('kokushi 13', kokushiShanten(parseHand('19m19p19s1234567z')), 0)
// 七対子 6対子=テンパイ
eq('chiitoi tenpai', chiitoitsuShanten(parseHand('1122334455667m')), 0)
eq('chiitoi via calc', calcShanten(parseHand('1122334455667m')), 0)
// バラバラ字牌 (通常形 最大8向聴付近)
eq('worst-ish', normalShanten(parseHand('1234567z1m4p7s')) >= 4, true)

// 上の '123456m789m11p13p' を再確認: 123m456m789m=3面子, 11p=雀頭, 13p=嵌張 -> テンパイ(0)では?
eq('recheck tenpai 2', calcShanten(parseHand('123456789m11p13p')), 0)

// --- 受け入れ ---
// 123456789m 55p 79p の嵌張テンパイ: 8p(idx16) 単待ち。8p は手牌0枚→残4。
{
  const r = ukeire(parseHand('123456789m5579p'))
  eq('ukeire tiles = [8p(idx16)]', r.tiles, [16])
  eq('ukeire count = 4', r.count, 4)
}

// 両面テンパイ 123456789m 11p 35p? いや 1m..9m(9) + 11p + ?? 13枚にする
// 23m 待ちのリャンメン例: 1m2m + 1m? 簡単な例: 一手前 13枚 "23456789m 1m? " 省略

// --- bestDiscards: 14枚 ---
{
  // 1112345678999m + 何か1枚(余分) -> 純正九蓮宝燈系は複雑なので簡単な14枚で
  // 123456789m 11p 123p = 14枚 完成形(和了) 全打牌で向聴は上がる
  const hand = parseHand('123456789m11p123p')
  eq('14 tiles', handSize(hand), 14)
  const evals = bestDiscards(hand)
  // 和了手から1枚切ると最善でテンパイ(0)
  eq('best discard shanten 0', evals[0].shanten, 0)
}

// 典型何切る: 234566m 234p 33667s + ツモ 例 -> ただ妥当な向聴であること
{
  const hand = parseHand('2334556m23456p77s')
  eq('size 14', handSize(hand), 14)
  const evals = bestDiscards(hand)
  console.log('sample best discards:', evals.slice(0, 5).map(e => `${formatHand(idxToCounts(e.tile))}=>sh${e.shanten}/uk${e.ukeire.count}`).join('  '))
}

function idxToCounts(i: number) {
  const c = new Array(34).fill(0)
  c[i] = 1
  return c
}

console.log(`\n${pass} passed, ${fail} failed`)
if (fail > 0) process.exit(1)
