import { useCallback, useEffect, useState } from 'react'
import { nextScore } from '../lib/mastery'

/**
 * 發音規則和子音名稱的熟練度，還有勾了哪些規則。
 * 期末考前的複習用，所以和錯題本一樣不進備份碼。
 */
const KEY = 'hangul.rules.v1'

interface RuleState {
  scores: Record<string, number>
  rules: string[]
  names: boolean
}

function load(fallbackRules: string[]): RuleState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw) as Partial<RuleState>
      return {
        scores: p.scores && typeof p.scores === 'object' ? p.scores : {},
        rules: Array.isArray(p.rules) ? p.rules.filter((r) => fallbackRules.includes(r)) : fallbackRules,
        names: p.names !== false,
      }
    }
  } catch {
    // 讀不到就從頭開始
  }
  return { scores: {}, rules: fallbackRules, names: true }
}

export function useRuleScores(allRules: string[]) {
  const [state, setState] = useState<RuleState>(() => load(allRules))

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      // 寫不進去就算了
    }
  }, [state])

  const record = useCallback(
    (keys: string[], correct: boolean) =>
      setState((s) => {
        const scores = { ...s.scores }
        for (const k of keys) scores[k] = nextScore(scores[k], correct)
        return { ...s, scores }
      }),
    [],
  )

  const setRules = useCallback((rules: string[]) => setState((s) => ({ ...s, rules })), [])
  const setNames = useCallback((names: boolean) => setState((s) => ({ ...s, names })), [])

  return { ...state, record, setRules, setNames }
}
