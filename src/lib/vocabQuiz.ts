/**
 * 單字測驗的出題引擎。
 *
 * 和字母那套（quiz.ts）刻意分開：字母要考拼音和拆字；
 * 單字只考「看得懂」「說得出」「聽得出」三件事，而且範圍是你自己勾的那幾週。
 *
 * 干擾項一律從同一批被勾選的單字裡抽，所以你分辨的是真正會考的那些字，
 * 不是拿沒學過的字來墊檔。分類練習（themes.ts）更進一步：干擾項先從「長得像」的那幾個抽。
 */
import type { VocabWord } from '../data/vocab'
import { shuffle, weightedPick } from './mastery'
import type { Option, Question } from './question'

export type VocabKind = 'koToMeaning' | 'meaningToKo' | 'listenToKo' | 'listenToMeaning'

export const VOCAB_KINDS: VocabKind[] = ['koToMeaning', 'meaningToKo', 'listenToKo', 'listenToMeaning']

export interface VocabQuizContext {
  /** 這次測驗範圍內的所有單字 */
  words: VocabWord[]
  /** 單字 → 熟練度，越低越容易被抽到 */
  scores: Record<string, number>
  /** 單字 → 最該拿來當干擾項的字（分類練習的同一列） */
  near?: Map<string, VocabWord[]>
  /** 只出這幾種題型，沒給就四種都出 */
  kinds?: VocabKind[]
}

/** 正解 + near 先放 + 其他字補到 4 個，不重複 */
function options(answer: string, near: string[], rest: string[], korean: boolean): Option[] {
  const picked = [answer]
  for (const c of [...shuffle(near), ...shuffle(rest)]) {
    if (picked.length >= 4) break
    if (!picked.includes(c)) picked.push(c)
  }
  return shuffle(picked).map((label) => ({ key: label, label, korean }))
}

/**
 * 出一題。words 是干擾選項的來源；有 near 的話先從 near 抽（例如 불 的 near 是 풀、뿔），
 * 不夠四個才從 words 補。
 */
export function makeVocabQuestion(
  word: VocabWord,
  words: VocabWord[],
  kind: VocabKind,
  near: VocabWord[] = [],
): Question {
  const askKo = kind === 'meaningToKo' || kind === 'listenToKo'
  const field = (w: VocabWord) => (askKo ? w.ko : w.meaning)
  const answerKey = field(word)
  const others = (list: VocabWord[]) => list.filter((w) => w.ko !== word.ko).map(field)
  const listen = kind === 'listenToKo' || kind === 'listenToMeaning'

  const title =
    kind === 'koToMeaning'
      ? '這個字是什麼意思？'
      : kind === 'meaningToKo'
        ? '「' + word.meaning + '」的韓文是哪一個？'
        : kind === 'listenToKo'
          ? '聽聽看，是哪一個字？'
          : '聽聽看，這個字是什麼意思？'

  return {
    kind,
    title,
    prompt: listen ? '🔊' : kind === 'koToMeaning' ? word.ko : word.meaning,
    promptKorean: kind === 'koToMeaning',
    speakText: kind === 'meaningToKo' ? undefined : word.ko,
    autoSpeak: listen,
    options: options(answerKey, others(near), others(words), askKo),
    answerKey,
    targets: [word.ko],
    explanation: `${word.ko}（${word.roman}）= ${word.meaning}`,
  }
}

export function generateVocabSession(ctx: VocabQuizContext, count: number): Question[] {
  const { words, scores, near, kinds = VOCAB_KINDS } = ctx
  // 只有一個字就湊不出選項，出不了題
  if (words.length < 2) return []

  const lookup = new Map(words.map((w) => [w.ko, w]))
  const questions: Question[] = []
  let guard = 0
  while (questions.length < count && guard++ < count * 20) {
    const ko = weightedPick(
      words.map((w) => w.ko),
      scores,
    )
    const word = lookup.get(ko)
    if (!word) continue
    const kind = kinds[Math.floor(Math.random() * kinds.length)]
    const q = makeVocabQuestion(word, words, kind, near?.get(ko))
    if (q.options.length < 2) continue
    // 避免連續兩題一模一樣
    const prev = questions[questions.length - 1]
    if (prev && prev.kind === q.kind && prev.targets[0] === q.targets[0]) continue
    questions.push(q)
  }
  return questions
}

/** 一輪要出幾題：字少的時候不要硬湊到 12 題，會一直重複 */
export const sessionSize = (wordCount: number): number =>
  Math.min(12, Math.max(4, wordCount))

// ── 學新字 ────────────────────────────────────────────────────────

/** 一批學幾個字：太多記不住 */
export const LEARN_BATCH = 6

/**
 * 挑這一批要學的字：分數最低的優先（還沒學過的是 0 分），同分的照課本順序，
 * 這樣會一週一週往下學，不會跳來跳去。
 */
export function pickLearnBatch(words: VocabWord[], scores: Record<string, number>): VocabWord[] {
  return words
    .map((w, i) => ({ w, i, s: scores[w.ko] ?? 0 }))
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .slice(0, LEARN_BATCH)
    .map((x) => x.w)
}

/** 干擾項：這一批優先（剛學的字之間最容易搞混），字太少就從範圍裡補 */
const distractorsFor = (batch: VocabWord[], pool: VocabWord[]): VocabWord[] =>
  batch.length >= 4 ? batch : [...batch, ...shuffle(pool).slice(0, 8)]

/**
 * 看完卡片之後的小測驗：每個字考兩次。第一輪看字選意思，
 * 第二輪看意思選字或用聽的 —— 剛學的字先認得字形再說。
 */
export function learnCheck(
  batch: VocabWord[],
  pool: VocabWord[],
  near?: Map<string, VocabWord[]>,
): Question[] {
  const distractors = distractorsFor(batch, pool)
  const make = (w: VocabWord, kind: VocabKind) =>
    makeVocabQuestion(w, distractors, kind, near?.get(w.ko))
  return [
    ...shuffle(batch).map((w) => make(w, 'koToMeaning')),
    ...shuffle(batch).map((w) => make(w, Math.random() < 0.5 ? 'meaningToKo' : 'listenToKo')),
  ]
}

/** 答錯的字再出一題（換個題型），排到最後面 */
export function retryQuestion(
  word: VocabWord,
  batch: VocabWord[],
  pool: VocabWord[],
  previousKind: string,
  near?: Map<string, VocabWord[]>,
): Question {
  const kinds = VOCAB_KINDS.filter((k) => k !== previousKind)
  const kind = kinds[Math.floor(Math.random() * kinds.length)]
  return makeVocabQuestion(word, distractorsFor(batch, pool), kind, near?.get(word.ko))
}
