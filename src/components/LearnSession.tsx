import { useEffect, useMemo, useState } from 'react'
import type { VocabWord } from '../data/vocab'
import { WORD_KIND_LABEL, wordKind } from '../data/vocab'
import { LEARN_BATCH, learnCheck, pickLearnBatch, retryQuestion } from '../lib/vocabQuiz'
import { ALL_NEAR, confusables } from '../lib/themes'
import type { Question } from '../lib/question'
import { speak, unlock } from '../lib/speech'
import { QuestionCard } from './QuestionCard'
import { VocabSummary } from './VocabView'
import type { ProgressState } from '../hooks/useProgress'

interface Props {
  /** 這次的範圍，例如勾的那幾週或某個分類 */
  title: string
  pool: VocabWord[]
  state: ProgressState
  recordVocab: (words: string[], correct: boolean) => void
  onExit: () => void
}

type Phase =
  | { type: 'cards'; batch: VocabWord[]; index: number }
  | {
      type: 'check'
      batch: VocabWord[]
      queue: Question[]
      index: number
      picked: string | null
      correct: number
      before: Record<string, number>
      /** 每個字被重考幾次了，免得一直卡在同一個字 */
      retries: Record<string, number>
    }
  | { type: 'done'; batch: VocabWord[]; queue: Question[]; correct: number; before: Record<string, number> }

/** 一個字最多重考幾次 */
const MAX_RETRY = 2

/**
 * 學新字：一次 6 個，先一張一張看（聽發音、看意思、看容易搞混的字），
 * 看完馬上小測驗，答錯的換個題型排到後面再考一次。
 */
export function LearnSession({ title, pool, state, recordVocab, onExit }: Props) {
  const [phase, setPhase] = useState<Phase>(() => ({
    type: 'cards',
    batch: pickLearnBatch(pool, state.vocabScores),
    index: 0,
  }))

  const nextBatch = () => {
    unlock()
    setPhase({ type: 'cards', batch: pickLearnBatch(pool, state.vocabScores), index: 0 })
  }

  if (phase.type === 'cards') {
    const word = phase.batch[phase.index]
    if (!word) return null
    const last = phase.index === phase.batch.length - 1
    return (
      <div className="space-y-4">
        <Header
          label={`${title}・學新字`}
          step={phase.index + 1}
          total={phase.batch.length}
          onExit={onExit}
        />
        <WordCard key={word.ko} word={word} />
        <div className="flex gap-3">
          <button
            type="button"
            disabled={phase.index === 0}
            onClick={() => setPhase({ ...phase, index: phase.index - 1 })}
            className="flex-1 rounded-xl border border-line bg-surface py-4 text-ink-2 active:bg-surface-3 disabled:opacity-40"
          >
            ‹ 上一個
          </button>
          <button
            type="button"
            onClick={() =>
              last
                ? setPhase({
                    type: 'check',
                    batch: phase.batch,
                    queue: learnCheck(phase.batch, pool, ALL_NEAR),
                    index: 0,
                    picked: null,
                    correct: 0,
                    before: { ...state.vocabScores },
                    retries: {},
                  })
                : setPhase({ ...phase, index: phase.index + 1 })
            }
            className="flex-[2] rounded-xl bg-accent-mid py-4 font-semibold text-oncolor active:bg-accent-deep"
          >
            {last ? '記好了，小測驗 ›' : '下一個 ›'}
          </button>
        </div>
        <BatchStrip batch={phase.batch} index={phase.index} onJump={(i) => setPhase({ ...phase, index: i })} />
      </div>
    )
  }

  if (phase.type === 'check') {
    const q = phase.queue[phase.index]
    if (!q) return null
    return (
      <CheckStep
        key={phase.index}
        question={q}
        index={phase.index}
        total={phase.queue.length}
        picked={phase.picked}
        onPick={(key) => {
          if (phase.picked) return
          const ok = key === q.answerKey
          recordVocab(q.targets, ok)
          if (q.speakText) speak(q.speakText)
          const ko = q.targets[0]
          const tries = phase.retries[ko] ?? 0
          const word = phase.batch.find((w) => w.ko === ko)
          const again =
            !ok && word && tries < MAX_RETRY
              ? [retryQuestion(word, phase.batch, pool, q.kind, ALL_NEAR)]
              : []
          setPhase({
            ...phase,
            picked: key,
            correct: phase.correct + (ok ? 1 : 0),
            queue: [...phase.queue, ...again],
            retries: again.length ? { ...phase.retries, [ko]: tries + 1 } : phase.retries,
          })
        }}
        onNext={() =>
          phase.index + 1 >= phase.queue.length
            ? setPhase({
                type: 'done',
                batch: phase.batch,
                queue: phase.queue,
                correct: phase.correct,
                before: phase.before,
              })
            : setPhase({ ...phase, index: phase.index + 1, picked: null })
        }
        onExit={onExit}
      />
    )
  }

  const left = pool.filter((w) => (state.vocabScores[w.ko] ?? 0) === 0).length
  return (
    <div className="space-y-3">
      <VocabSummary
        targets={phase.queue.flatMap((q) => q.targets)}
        before={phase.before}
        total={phase.queue.length}
        state={state}
        correctCount={phase.correct}
        onAgain={nextBatch}
        onExit={onExit}
        againLabel={`下一批 ${LEARN_BATCH} 個`}
        exitLabel="回單字"
      />
      <p className="text-center text-xs text-ink-4">
        這個範圍還有 {left} 個字一分都還沒有。分數低的字會優先排進下一批。
      </p>
    </div>
  )
}

function Header({ label, step, total, onExit }: { label: string; step: number; total: number; onExit: () => void }) {
  return (
    <div className="flex items-center gap-3 text-xs text-ink-3">
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span>
        {step} / {total}
      </span>
      <button type="button" onClick={onExit} className="text-ink-4">
        結束
      </button>
    </div>
  )
}

/** 一張單字卡：一出現就念一次 */
function WordCard({ word }: { word: VocabWord }) {
  useEffect(() => {
    speak(word.ko)
  }, [word.ko])
  const kind = wordKind(word)
  const similar = useMemo(() => confusables(word.ko), [word.ko])

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => speak(word.ko)}
        className="flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-surface px-4 py-6 active:bg-surface-3"
      >
        <span className="font-kr text-6xl leading-tight text-ink">{word.ko}</span>
        <span className="text-sm text-ink-4">{word.roman}</span>
        <span className="text-2xl text-ink">{word.meaning}</span>
        <span className="text-xs text-ink-4">
          {WORD_KIND_LABEL[kind]}
          {kind === 'hanja' && <span className="ml-1 text-accent">{word.hanja}</span>}
          {kind === 'loan' && <span className="ml-1 text-accent">{word.en}</span>}
          　🔊 點一下再聽
        </span>
      </button>
      <button
        type="button"
        onClick={() => speak(word.ko, { rate: 0.7 })}
        className="w-full rounded-xl border border-line bg-surface-2 py-2.5 text-sm text-ink-2 active:bg-surface-3"
      >
        🐢 慢慢念
      </button>
      {similar.length > 0 && (
        <div className="rounded-xl bg-warn/10 p-3 text-sm text-ink-2">
          <div className="mb-1 text-xs font-semibold text-warn-text">⚠️ 小心別搞混</div>
          {similar.map((s, i) => (
            <div key={i} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {s.label && <span className="text-xs text-ink-4">{s.label}</span>}
              {s.words.map((w) => (
                <button key={w.ko} type="button" onClick={() => speak(w.ko)} className="active:opacity-60">
                  <span className="font-kr text-lg text-ink">{w.ko}</span>
                  <span className="ml-1 text-xs text-ink-3">{w.meaning}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** 這一批的字排一排，點了可以跳回去看 */
function BatchStrip({ batch, index, onJump }: { batch: VocabWord[]; index: number; onJump: (i: number) => void }) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      {batch.map((w, i) => (
        <button
          key={w.ko}
          type="button"
          onClick={() => onJump(i)}
          className={`font-kr rounded-lg border px-2 py-1 text-sm ${
            i === index ? 'border-accent bg-accent/20 text-accent' : 'border-line bg-surface text-ink-3'
          }`}
        >
          {w.ko}
        </button>
      ))}
    </div>
  )
}

function CheckStep(props: {
  question: Question
  index: number
  total: number
  picked: string | null
  onPick: (key: string) => void
  onNext: () => void
  onExit: () => void
}) {
  const { question } = props
  // 聽力題一出現就自動播放
  useEffect(() => {
    if (question.autoSpeak && question.speakText) speak(question.speakText)
  }, [question])
  return <QuestionCard {...props} />
}
