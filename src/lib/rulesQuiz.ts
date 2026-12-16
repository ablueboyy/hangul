/**
 * 發音規則和子音名稱的選擇題。
 *
 * 題型：
 * - say：看寫法選實際念法（음악 → [으막]）
 * - which：看「寫法 → 念法」選是哪一條規則（勾兩條以上才出）
 * - name：看子音選名字（ㄱ → 기역），干擾項先抽長得像的（ㄲ 的 쌍기역、ㅋ 的 키읔）
 * - letter：看名字選子音
 *
 * 分數另外存（hooks/useRuleScores），key 是 `p:寫法` 和 `n:子音`。
 */
import { PRON_RULES, PRON_RULE_BY_ID, type PronExample, type PronRule, type PronRuleId } from '../data/rules'
import { LETTERS, type Letter } from '../data/hangul'
import { shuffle, weightedPick } from './mastery'
import type { Option, Question } from './question'

/** 19 個子音（基本 14 + 硬音 5），照字母表順序 */
export const CONSONANTS: Letter[] = LETTERS.filter(
  (l) => l.type === 'consonant' || l.type === 'tenseConsonant',
)

/** 子音的「同一家」：平音、激音、硬音 —— 名字最容易搞混的 */
const FAMILY: string[][] = [
  ['ㄱ', 'ㅋ', 'ㄲ'],
  ['ㄷ', 'ㅌ', 'ㄸ'],
  ['ㅂ', 'ㅍ', 'ㅃ'],
  ['ㅅ', 'ㅆ'],
  ['ㅈ', 'ㅊ', 'ㅉ'],
  ['ㄴ', 'ㄹ', 'ㅁ', 'ㅇ', 'ㅎ'],
]

export const exampleKey = (e: PronExample) => 'p:' + e.written
export const nameKey = (l: Letter) => 'n:' + l.char

const bracket = (s: string) => `[${s}]`

function pickOptions(answer: string, near: string[], rest: string[], korean: boolean): Option[] {
  const out = [answer]
  for (const c of [...shuffle(near), ...shuffle(rest)]) {
    if (out.length >= 4) break
    if (!out.includes(c)) out.push(c)
  }
  return shuffle(out).map((label) => ({ key: label, label, korean }))
}

function sayQuestion(rule: PronRule, e: PronExample): Question {
  // 照寫法念（忘了套規則）是最常見的錯，所以寫法本身一定放進選項
  const near = [e.written, ...e.wrong].filter((x) => x !== e.said)
  return {
    kind: 'say',
    title: '實際怎麼念？',
    prompt: e.written,
    promptKorean: true,
    autoSpeak: false,
    options: pickOptions(e.said, near, [], true).map((o) => ({ ...o, label: bracket(o.label) })),
    answerKey: e.said,
    targets: [exampleKey(e)],
    explanation: `${e.written} → [${e.said}]（${e.meaning}）　${rule.title}：${rule.short}`,
  }
}

function whichQuestion(rule: PronRule, e: PronExample, pool: PronRule[]): Question {
  const titles = (pool.length >= 2 ? pool : PRON_RULES).map((r) => r.title)
  return {
    kind: 'which',
    title: '這是哪一條規則？',
    prompt: `${e.written} → [${e.said}]`,
    promptKorean: true,
    promptSmall: true,
    autoSpeak: false,
    options: pickOptions(rule.title, titles.filter((t) => t !== rule.title), [], false),
    answerKey: rule.title,
    targets: [exampleKey(e)],
    explanation: `${rule.title}：${rule.short}`,
  }
}

const familyOf = (char: string): string[] => FAMILY.find((f) => f.includes(char)) ?? []

function nameQuestion(l: Letter, toName: boolean): Question {
  const near = CONSONANTS.filter((c) => c.char !== l.char && familyOf(l.char).includes(c.char))
  const rest = CONSONANTS.filter((c) => c.char !== l.char)
  const field = (c: Letter) => (toName ? c.name : c.char)
  return {
    kind: toName ? 'name' : 'letter',
    title: toName ? '這個子音叫什麼名字？' : `「${l.name}」是哪一個子音？`,
    prompt: toName ? l.char : l.name,
    promptKorean: true,
    autoSpeak: false,
    options: pickOptions(field(l), near.map(field), rest.map(field), true),
    answerKey: field(l),
    targets: [nameKey(l)],
    explanation: `${l.char} 的名字是 ${l.name}，音是 ${l.sound}（${l.roman}）`,
  }
}

/** 答完要念出來的東西：規則題念寫法（TTS 會照規則念），名字題念名字 */
export function speakFor(q: Question): string | undefined {
  const key = q.targets[0]
  if (key.startsWith('p:')) return key.slice(2)
  if (key.startsWith('n:')) return CONSONANTS.find((c) => c.char === key.slice(2))?.name
  return undefined
}

export interface RuleQuizScope {
  rules: PronRuleId[]
  names: boolean
}

export function generateRuleSession(scope: RuleQuizScope, scores: Record<string, number>, count = 12): Question[] {
  const rules = scope.rules.map((id) => PRON_RULE_BY_ID.get(id)!).filter(Boolean)
  const examples = new Map<string, { rule: PronRule; e: PronExample }>()
  for (const rule of rules) for (const e of rule.examples) examples.set(exampleKey(e), { rule, e })
  const names = new Map(scope.names ? CONSONANTS.map((l) => [nameKey(l), l]) : [])
  const keys = [...examples.keys(), ...names.keys()]
  if (keys.length === 0) return []

  const out: Question[] = []
  const used = new Set<string>()
  let guard = 0
  while (out.length < count && guard++ < count * 20) {
    const key = weightedPick(keys, scores)
    // 範圍夠大就一輪不重複
    if (used.has(key) && used.size < keys.length) continue
    used.add(key)
    const ex = examples.get(key)
    if (ex) {
      out.push(rules.length >= 2 && Math.random() < 0.35 ? whichQuestion(ex.rule, ex.e, rules) : sayQuestion(ex.rule, ex.e))
      continue
    }
    const l = names.get(key)
    if (l) out.push(nameQuestion(l, Math.random() < 0.6))
  }
  return out
}
