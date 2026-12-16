/**
 * 分類（data/themes.ts）和單字庫接起來：把 ko 換成真正的單字，
 * 算出每個字「最容易搞混的是哪幾個」給出題用。
 */
import { THEMES, type Theme } from '../data/themes'
import { WORD_BY_KO, type VocabWord } from '../data/vocab'

const lookup = (ko: string[]): VocabWord[] =>
  ko.map((k) => WORD_BY_KO.get(k)).filter((w): w is VocabWord => w !== undefined)

export const themeVocab = (t: Theme): VocabWord[] => lookup(t.rows.flatMap((r) => r.words))

export const rowVocab = (words: string[]): VocabWord[] => lookup(words)

/** 一個分類裡，每個字 → 同一列的其他字 */
export function themeNear(t: Theme): Map<string, VocabWord[]> {
  const near = new Map<string, VocabWord[]>()
  for (const row of t.rows) {
    const list = lookup(row.words)
    for (const w of list) near.set(w.ko, [...(near.get(w.ko) ?? []), ...list.filter((x) => x.ko !== w.ko)])
  }
  return near
}

/** 所有分類合起來的 near，學新字和一般測驗用 */
export const ALL_NEAR: Map<string, VocabWord[]> = (() => {
  const all = new Map<string, VocabWord[]>()
  for (const t of THEMES) {
    for (const [ko, list] of themeNear(t)) {
      const have = all.get(ko) ?? []
      all.set(ko, [...have, ...list.filter((w) => !have.some((h) => h.ko === w.ko))])
    }
  }
  return all
})()

/** 學新字的卡片上提醒「小心別跟誰搞混」：只看 contrast 那種分類 */
export function confusables(ko: string): { label?: string; words: VocabWord[] }[] {
  return THEMES.filter((t) => t.kind === 'contrast').flatMap((t) =>
    t.rows
      .filter((r) => r.words.includes(ko) && r.words.length <= 4)
      .map((r) => ({ label: r.label, words: lookup(r.words.filter((k) => k !== ko)) })),
  )
}
