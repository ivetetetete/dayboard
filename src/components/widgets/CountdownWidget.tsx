import { useEffect, useState, type FormEvent } from 'react'
import { Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, X } from 'lucide-react'
import { LOCALE_MAP, type Translations } from '../../i18n/translations'
import type { CountdownItem, Language } from '../../types'
import {
  WidgetActionButton,
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface CountdownWidgetProps {
  countdowns: CountdownItem[]
  colSpan: number
  rowSpan: number
  language: Language
  t: Translations
  onUpdateCountdowns: (next: CountdownItem[]) => void
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function daysUntil(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

function detailedDiff(dateStr: string, timeStr: string, nowMs: number) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const [hh, mm] = timeStr.split(':').map(Number)
  const targetMs = new Date(y, m - 1, d, hh || 0, mm || 0, 0).getTime()
  const diffMs = targetMs - nowMs
  const passed = diffMs <= 0
  const absSec = Math.floor(Math.abs(diffMs) / 1000)
  const days = Math.floor(absSec / 86400)
  const hours = Math.floor((absSec % 86400) / 3600)
  const minutes = Math.floor((absSec % 3600) / 60)
  const seconds = absSec % 60
  return { passed, days, hours, minutes, seconds }
}

export function CountdownWidget({
  countdowns,
  rowSpan,
  language,
  t,
  onUpdateCountdowns,
}: CountdownWidgetProps) {
  const isCompactHeight = rowSpan === 1
  const [activeIdx, setActiveIdx] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [nowMs, setNowMs] = useState(() => Date.now())

  const locale = LOCALE_MAP[language]
  const safeIdx =
    countdowns.length > 0 ? Math.min(activeIdx, countdowns.length - 1) : 0
  const current = countdowns[safeIdx]
  const hasTime = Boolean(current?.time)

  useEffect(() => {
    if (!hasTime) return
    setNowMs(Date.now())
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [hasTime])

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setDate('')
    setTime('')
  }

  const startEdit = (item: CountdownItem) => {
    setEditingId(item.id)
    setTitle(item.title)
    setDate(item.date)
    setTime(item.time ?? '')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date) return
    if (editingId) {
      onUpdateCountdowns(
        countdowns.map((c) =>
          c.id === editingId
            ? {
                ...c,
                title: title.trim(),
                date,
                time: time.trim() || undefined,
              }
            : c,
        ),
      )
      resetForm()
      return
    }
    const next: CountdownItem[] = [
      ...countdowns,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        date,
        time: time.trim() || undefined,
      },
    ]
    onUpdateCountdowns(next)
    setActiveIdx(next.length - 1)
    resetForm()
  }

  const removeItem = (id: string) => {
    if (editingId === id) resetForm()
    const next = countdowns.filter((c) => c.id !== id)
    onUpdateCountdowns(next)
    setActiveIdx(0)
  }

  const diffDays = current ? daysUntil(current.date) : 0
  const detailed =
    current && current.time
      ? detailedDiff(current.date, current.time, nowMs)
      : null

  const formattedDate = current
    ? (() => {
        const [y, m, d] = current.date.split('-').map(Number)
        const base = new Intl.DateTimeFormat(locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(new Date(y, m - 1, d))
        return current.time ? `${base} · ${current.time}` : base
      })()
    : ''

  return (
    <div
      className={`group/cd relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-center ${
        isCompactHeight ? 'gap-1' : 'gap-1.5'
      }`}
    >
      <div className="absolute right-0 top-0 z-10 flex items-center gap-1 opacity-0 transition group-hover/cd:opacity-100 focus-within:opacity-100">
        <WidgetActionButton
          onClick={() => setModalOpen(true)}
          title={t.addCountdown}
          variant="accent"
        >
          <Plus className="h-3.5 w-3.5" />
        </WidgetActionButton>
        <WidgetSettingsButton
          onClick={() => setModalOpen(true)}
          title={t.countdownSettingsTitle}
        />
      </div>

      {!current ? (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Plus className="h-5 w-5" />
          <span>{t.countdownEmpty}</span>
        </button>
      ) : detailed ? (
        /* Detailed live countdown (Days · Hours · Minutes · Seconds) */
        <div
          className={`flex w-full flex-col items-center justify-center ${
            isCompactHeight ? 'gap-1' : 'gap-2'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-center gap-1.5 @xs:gap-3 @sm:gap-4">
            {(
              [
                [String(detailed.days), t.unitDays],
                [pad2(detailed.hours), t.unitHours],
                [pad2(detailed.minutes), t.unitMinutes],
                [pad2(detailed.seconds), t.unitSeconds],
              ] as const
            ).map(([val, unit], idx) => (
              <div key={idx} className="flex items-baseline gap-0.5">
                <span
                  className={`font-display font-extrabold leading-none tracking-tighter tabular-nums text-[var(--accent)] ${
                    isCompactHeight
                      ? 'text-2xl @xs:text-3xl @sm:text-4xl'
                      : 'text-4xl @xs:text-5xl @sm:text-6xl @md:text-7xl'
                  }`}
                >
                  {val}
                </span>
                <span className="text-[10px] font-bold uppercase text-[var(--text-muted)] @sm:text-sm @md:text-base">
                  {unit}
                </span>
              </div>
            ))}
          </div>

          <div className="min-w-0 max-w-full">
            <p
              className={`truncate font-semibold text-[var(--text)] ${
                isCompactHeight ? 'text-xs' : 'text-sm @sm:text-base @md:text-lg'
              }`}
            >
              {current.title}
            </p>
            {!isCompactHeight && (
              <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-muted)] @sm:text-sm">
                {detailed.passed
                  ? `${t.countdownPassed(Math.max(1, detailed.days))} · ${formattedDate}`
                  : formattedDate}
              </p>
            )}
          </div>
        </div>
      ) : (
        /* Days-only big hero countdown */
        <div
          className={`flex items-center justify-center ${
            isCompactHeight
              ? 'flex-row gap-3 text-left'
              : 'flex-col gap-1.5 @md:flex-row @md:gap-6 @md:text-left'
          }`}
        >
          <div
            className={`font-display font-extrabold leading-none tracking-tighter tabular-nums text-[var(--accent)] ${
              isCompactHeight
                ? 'text-4xl @sm:text-5xl'
                : 'text-6xl @xs:text-7xl @sm:text-8xl @md:text-9xl'
            }`}
          >
            {Math.abs(diffDays)}
          </div>

          <div className="min-w-0">
            <p
              className={`font-semibold text-[var(--text)] ${
                isCompactHeight ? 'text-xs @sm:text-sm' : 'text-sm @sm:text-base @md:text-lg'
              }`}
            >
              {diffDays === 0
                ? t.countdownToday
                : diffDays > 0
                  ? t.daysLeft(diffDays)
                  : t.countdownPassed(Math.abs(diffDays))}
            </p>
            <p className="mt-0.5 max-w-full truncate text-[11px] font-medium text-[var(--text-muted)] @sm:text-sm @md:text-base">
              {current.title}
              {!isCompactHeight ? ` · ${formattedDate}` : ''}
            </p>
          </div>
        </div>
      )}

      {countdowns.length > 1 && (
        <div className="mt-1.5 flex items-center gap-2 @sm:mt-2.5">
          <button
            type="button"
            onClick={() =>
              setActiveIdx(
                (safeIdx - 1 + countdowns.length) % countdowns.length,
              )
            }
            className="rounded-md p-0.5 text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <div className="flex gap-1">
            {countdowns.map((c, idx) => (
              <span
                key={c.id}
                className={`h-1.5 w-1.5 rounded-full transition ${
                  idx === safeIdx ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setActiveIdx((safeIdx + 1) % countdowns.length)}
            className="rounded-md p-0.5 text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Countdown Settings Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.countdownSettingsTitle}
        closeLabel={t.close}
        onClose={() => {
          setModalOpen(false)
          resetForm()
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.addCountdown}
            </label>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X className="h-3 w-3" />
                {t.close}
              </button>
            )}
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.countdownTitlePlaceholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
            />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              title={t.countdownTimeOptional}
              aria-label={t.countdownTimeOptional}
              className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {t.countdownTimeOptional}
          </p>
          <button
            type="submit"
            disabled={!title.trim() || !date}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
          >
            {editingId ? (
              <>
                <Check className="h-3.5 w-3.5" />
                {t.addEvent}
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                {t.add}
              </>
            )}
          </button>
        </form>

        {countdowns.length > 0 && (
          <div className="space-y-2 border-t border-[var(--border)] pt-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.manageItemsLabel}
            </label>
            <div className="space-y-1.5">
              {countdowns.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition ${
                    editingId === c.id
                      ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)]'
                      : 'bg-[var(--surface-subtle)]'
                  }`}
                >
                  <span className="truncate font-medium text-[var(--text)]">
                    {c.title} · {c.date}
                    {c.time ? ` ${c.time}` : ''}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      aria-label="Edit"
                      className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--accent)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(c.id)}
                      aria-label="Delete"
                      className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </WidgetSettingsModal>
    </div>
  )
}
