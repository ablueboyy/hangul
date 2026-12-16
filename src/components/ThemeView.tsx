import { useEffect, useState } from 'react'
import { THEMES, type Theme } from '../data/themes'
import { rowVocab, themeVocab } from '../lib/themes'
import { isMastered } from '../lib/mastery'
import { speak, speakSequence, stopSpeaking } from '../lib/speech'
import type { ProgressState } from '../hooks/useProgress'

/** 分類清單：一列一個，點進去看表 */
export function ThemeList({ state, onOpen }: { state: ProgressState; onOpen: (id: string) => void }) {
  return (
    <section>
      <h2 className="mb-1 text-sm font-semibold text-ink-2">相似的放一起</h2>
      <p className="mb-2 text-xs leading-relaxed text-ink-4">
        把容易搞混的字排在一起比：方位、兩套數字、只差在平音／激音／硬音的字……測驗的錯誤選項會先從同一列抽。
      </p>
      <div className="grid grid-cols-2 gap-2">
        {THEMES.map((t) => {
          const words = themeVocab(t)
          const done = words.filter((w) => isMastered(state.vocabScores[w.ko])).length
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onOpen(t.id)}
              className="flex items-center gap-2 rounded-xl border border-line bg-surface p-3 text-left active:bg-surface-3"
            >
              <span className="text-xl">{t.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{t.title}</span>
                <span className="block text-[11px] text-ink-4">
                  {words.length} 字・精通 {done}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

/** 一個分類的表：每一列並排，可以整列連著念 */
export function ThemeDetail({
  theme,
  state,
  onLearn,
  onQuiz,
  onBack,
}: {
  theme: Theme
  state: ProgressState
  onLearn: () => void
  onQuiz: () => void
  onBack: () => void
}) {
  const [playing, setPlaying] = useState<{ row: number; index: number } | null>(null)
  useEffect(() => () => stopSpeaking(), [])
  const words = themeVocab(theme)

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="text-sm text-accent">
        ‹ 單字
      </button>
      <div>
        <h2 className="text-lg font-semibold text-ink">
          {theme.icon} {theme.title}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-3">{theme.note}</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onLearn}
          className="flex-1 rounded-xl border border-accent py-3 font-semibold text-accent active:bg-accent/10"
        >
          📘 學這組
        </button>
        <button
          type="button"
          onClick={onQuiz}
          disabled={words.length < 2}
          className="flex-1 rounded-xl bg-accent-mid py-3 font-semibold text-oncolor active:bg-accent-deep disabled:opacity-50"
        >
          {theme.kind === 'contrast' ? '🎧 對比測驗' : '測驗'}
        </button>
      </div>

      {theme.rows.map((row, r) => {
        const list = rowVocab(row.words)
        return (
          <section key={r} className="rounded-2xl border border-line bg-surface p-3">
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="text-xs font-semibold text-ink-3">{row.label ?? theme.title}</h3>
              <button
                type="button"
                onClick={() =>
                  speakSequence(
                    list.map((w) => w.ko),
                    { gap: 400, onStep: (i) => setPlaying(i < 0 ? null : { row: r, index: i }) },
                  )
                }
                className="text-xs text-accent"
              >
                ▶ 連著念
              </button>
            </div>
            <div className={`grid gap-2 ${list.length <= 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
              {list.map((w, i) => {
                const lit = playing?.row === r && playing.index === i
                return (
                  <button
                    key={w.ko}
                    type="button"
                    onClick={() => speak(w.ko)}
                    className={`flex flex-col items-center rounded-xl border px-1 py-2 active:scale-95 ${
                      lit
                        ? 'border-accent bg-accent/20'
                        : isMastered(state.vocabScores[w.ko])
                          ? 'border-ok/50 bg-ok/10'
                          : 'border-line-soft bg-sunken'
                    }`}
                  >
                    <span className="font-kr text-xl leading-tight text-ink">{w.ko}</span>
                    <span className="mt-0.5 text-[10px] text-ink-4">{w.roman}</span>
                    <span className="mt-0.5 line-clamp-2 text-center text-[11px] leading-tight text-ink-2">
                      {w.meaning}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
      <p className="text-center text-xs text-ink-4">綠色框是已經精通的字</p>
    </div>
  )
}
