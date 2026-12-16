import { useEffect, useState, type ReactNode } from 'react'
import { PRON_RULES, type PronRule, type PronRuleId } from '../data/rules'
import { CONSONANTS, exampleKey, generateRuleSession, nameKey, speakFor } from '../lib/rulesQuiz'
import { isMastered, shuffle } from '../lib/mastery'
import type { Question } from '../lib/question'
import { speak, speakSequence, stopSpeaking, unlock } from '../lib/speech'
import { useRuleScores } from '../hooks/useRuleScores'
import { QuestionCard } from './QuestionCard'

const ALL_RULES = PRON_RULES.map((r) => r.id)

/**
 * 規則：子音名稱 + 發音規則（連音、硬音化、激音化、鼻音化……）。
 * 上面勾範圍做選擇題，下面是可以展開來讀的說明和例子，例子點了會念。
 */
export function RulesView() {
  const rs = useRuleScores(ALL_RULES)
  const [session, setSession] = useState<{ questions: Question[]; correct: boolean[] } | null>(null)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)

  const start = (questions: Question[]) => {
    unlock()
    if (questions.length === 0) return
    setSession({ questions, correct: [] })
    setIndex(0)
    setPicked(null)
  }
  const startScope = () =>
    start(generateRuleSession({ rules: rs.rules as PronRuleId[], names: rs.names }, rs.scores))

  if (session && index >= session.questions.length) {
    const right = session.correct.filter(Boolean).length
    const missed = session.questions.filter((_, i) => !session.correct[i])
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface p-5 text-center">
          <div className="text-sm text-ink-3">這一輪</div>
          <div className="mt-1 text-4xl font-semibold text-ink">
            {right} <span className="text-xl text-ink-4">/ {session.questions.length}</span>
          </div>
        </div>
        {missed.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-ink-2">答錯的</h3>
            {missed.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  const t = speakFor(q)
                  if (t) speak(t)
                }}
                className="font-kr w-full rounded-xl border border-bad/50 bg-bad/10 p-3 text-left text-sm text-ink-2"
              >
                {q.explanation}
              </button>
            ))}
          </section>
        )}
        <div className="space-y-2">
          {missed.length > 0 && (
            <button
              type="button"
              onClick={() => start(shuffle(missed))}
              className="w-full rounded-xl bg-bad-deep py-3 font-semibold text-oncolor active:bg-bad-press"
            >
              錯的再練一次
            </button>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSession(null)}
              className="flex-1 rounded-xl border border-line bg-surface py-3 text-ink-2 active:bg-surface-3"
            >
              回規則
            </button>
            <button
              type="button"
              onClick={startScope}
              className="flex-1 rounded-xl bg-accent-mid py-3 font-semibold text-oncolor active:bg-accent-deep"
            >
              再來一輪
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (session) {
    const q = session.questions[index]
    return (
      <QuestionCard
        question={q}
        index={index}
        total={session.questions.length}
        picked={picked}
        onPick={(key) => {
          if (picked) return
          const ok = key === q.answerKey
          setPicked(key)
          rs.record(q.targets, ok)
          setSession({ ...session, correct: [...session.correct, ok] })
          const t = speakFor(q)
          if (t) speak(t)
        }}
        onNext={() => {
          setIndex((i) => i + 1)
          setPicked(null)
        }}
        onExit={() => setSession(null)}
      />
    )
  }

  const toggleRule = (id: PronRuleId) =>
    rs.setRules(rs.rules.includes(id) ? rs.rules.filter((r) => r !== id) : ALL_RULES.filter((r) => r === id || rs.rules.includes(r)))
  const nothing = rs.rules.length === 0 && !rs.names

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-semibold text-ink">測驗範圍</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-4">
          「實際怎麼念」選念法、「哪一條規則」選規則名稱（勾兩條以上才會出）、子音名稱兩個方向都考。
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Chip on={rs.names} onClick={() => rs.setNames(!rs.names)}>
            子音名稱 <Count keys={CONSONANTS.map(nameKey)} scores={rs.scores} />
          </Chip>
          {PRON_RULES.map((r) => (
            <Chip key={r.id} on={rs.rules.includes(r.id)} onClick={() => toggleRule(r.id)}>
              {r.title} <Count keys={r.examples.map(exampleKey)} scores={rs.scores} />
            </Chip>
          ))}
        </div>
        <div className="mt-2 flex gap-3 text-xs">
          <button type="button" onClick={() => { rs.setRules(ALL_RULES); rs.setNames(true) }} className="text-accent">
            全選
          </button>
          <button type="button" onClick={() => { rs.setRules([]); rs.setNames(false) }} className="text-ink-4">
            清除
          </button>
        </div>
        <button
          type="button"
          disabled={nothing}
          onClick={startScope}
          className="mt-3 w-full rounded-xl bg-accent-mid py-3 font-semibold text-oncolor active:bg-accent-deep disabled:opacity-50"
        >
          {nothing ? '先勾範圍' : '開始測驗（12 題）'}
        </button>
      </section>

      <NameSheet scores={rs.scores} />

      {PRON_RULES.map((r) => (
        <RuleCard key={r.id} rule={r} scores={rs.scores} onDrill={() => start(generateRuleSession({ rules: [r.id], names: false }, rs.scores, 10))} />
      ))}
    </div>
  )
}

/** 精通幾個 / 共幾個 */
function Count({ keys, scores }: { keys: string[]; scores: Record<string, number> }) {
  const done = keys.filter((k) => isMastered(scores[k])).length
  return (
    <span className="ml-1 text-[10px] opacity-70">
      {done}/{keys.length}
    </span>
  )
}

/** 子音名稱表：19 個，點了念名字，可以整排連著念 */
function NameSheet({ scores }: { scores: Record<string, number> }) {
  const [playing, setPlaying] = useState<number | null>(null)
  useEffect(() => () => stopSpeaking(), [])
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-base font-semibold text-ink">子音名稱</h2>
        <button
          type="button"
          onClick={() =>
            speakSequence(
              CONSONANTS.map((c) => c.name),
              { gap: 350, onStep: (i) => setPlaying(i < 0 ? null : i) },
            )
          }
          className="text-xs text-accent"
        >
          ▶ 全部念
        </button>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-ink-4">
        規律：名字是「子音 + ㅣ、ㅇ + ㅡ + 子音」（니은、리을、미음……）。三個例外要死背：
        <span className="font-kr text-ink-2"> 기역・디귿・시옷</span>。硬音前面加 쌍（雙）。
      </p>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {CONSONANTS.map((c, i) => (
          <button
            key={c.char}
            type="button"
            onClick={() => speak(c.name)}
            className={`flex flex-col items-center rounded-xl border py-2 active:scale-95 ${
              playing === i
                ? 'border-accent bg-accent/20'
                : isMastered(scores[nameKey(c)])
                  ? 'border-ok/50 bg-ok/10'
                  : 'border-line-soft bg-sunken'
            }`}
          >
            <span className="font-kr text-2xl leading-tight text-ink">{c.char}</span>
            <span className="font-kr text-sm text-ink-2">{c.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function RuleCard({ rule, scores, onDrill }: { rule: PronRule; scores: Record<string, number>; onDrill: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-baseline justify-between text-left">
        <h2 className="text-base font-semibold text-ink">{rule.title}</h2>
        <span className="text-xs text-ink-4">{open ? '收起 ▴' : '展開 ▾'}</span>
      </button>
      <p className="mt-1 text-sm text-ink-3">{rule.short}</p>
      <div className="font-kr mt-2 space-y-1 rounded-xl bg-sunken p-3 text-sm text-ink">
        {rule.pattern.map((p) => (
          <div key={p}>{p}</div>
        ))}
      </div>
      {open && (
        <div className="mt-3 space-y-3">
          <p className="text-sm leading-relaxed text-ink-2">{rule.explain}</p>
          <div className="divide-y divide-line-soft rounded-xl bg-sunken">
            {rule.examples.map((e) => (
              <button
                key={e.written}
                type="button"
                onClick={() => speak(e.written)}
                className="flex w-full items-baseline gap-3 px-3 py-2 text-left active:bg-surface-3"
              >
                <span className="font-kr w-24 shrink-0 text-lg text-ink">{e.written}</span>
                <span className="font-kr w-28 shrink-0 text-lg text-accent">[{e.said}]</span>
                <span className="min-w-0 flex-1 truncate text-right text-xs text-ink-3">
                  {isMastered(scores[exampleKey(e)]) && <span className="mr-1 text-ok-text">✓</span>}
                  {e.meaning}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onDrill}
            className="w-full rounded-xl border border-accent py-2.5 text-sm font-semibold text-accent active:bg-accent/10"
          >
            只練這一條
          </button>
        </div>
      )}
    </section>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-full border px-3 py-1 text-sm active:scale-95 ${
        on ? 'border-accent bg-accent/20 text-accent' : 'border-line bg-surface text-ink-3'
      }`}
    >
      {children}
    </button>
  )
}
