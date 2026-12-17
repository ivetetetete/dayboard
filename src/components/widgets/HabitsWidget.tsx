import { useMemo, useState, type FormEvent } from 'react'
import { Check, Flame, Plus, Trash2 } from 'lucide-react'
import { LOCALE_MAP, type Translations } from '../../i18n/translations'
import type { HabitItem, Language } from '../../types'
import {
  WidgetActionButton,
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface HabitsWidgetProps {
  habits: HabitItem[]
  language: Language
  t: Translations
  onUpdateHabits: (next: HabitItem[]) => void
}

function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getCurrentWeekDates(): Date[] {
  const today = new Date()
  const dayOfWeek = (today.getDay() + 6) % 7
  const monday = new Date(today)
  monday.setDate(today.getDate() - dayOfWeek)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

function calcStreak(completedDates: string[]): number {
  const set = new Set(completedDates)
  let streak = 0
  const d = new Date()
  if (!set.has(toDateKey(d))) {
    d.setDate(d.getDate() - 1)
  }
  while (set.has(toDateKey(d))) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

export function HabitsWidget({
  habits,
  language,
  t,
  onUpdateHabits,
}: HabitsWidgetProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const locale = LOCALE_MAP[language]
  const todayKey = useMemo(() => toDateKey(new Date()), [])
  const weekDays = useMemo(() => getCurrentWeekDates(), [])

  const dayHeaders = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
    return weekDays.map((d) => ({
      key: toDateKey(d),
      label: fmt.format(d).toUpperCase(),
      isToday: toDateKey(d) === todayKey,
    }))
  }, [locale, weekDays, todayKey])

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onUpdateHabits([
      ...habits,
      { id: crypto.randomUUID(), name: trimmed, completedDates: [] },
    ])
    setName('')
  }

  const toggleDate = (habitId: string, dateKey: string) => {
    onUpdateHabits(
      habits.map((h) => {
        if (h.id !== habitId) return h
        const exists = h.completedDates.includes(dateKey)
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey],
        }
      }),
    )
  }

  const removeHabit = (habitId: string) => {
    onUpdateHabits(habits.filter((h) => h.id !== habitId))
  }

  return (
    <div className="group/habits relative flex h-full flex-col gap-2">
      <div className="absolute right-0 top-0 z-10 flex items-center gap-1 opacity-0 transition group-hover/habits:opacity-100 focus-within:opacity-100">
        <WidgetActionButton
          onClick={() => setModalOpen(true)}
          title={t.add}
          variant="accent"
        >
          <Plus className="h-3.5 w-3.5" />
        </WidgetActionButton>
        <WidgetSettingsButton
          onClick={() => setModalOpen(true)}
          title={t.habitsSettingsTitle}
        />
      </div>

      {habits.length === 0 ? (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Plus className="h-5 w-5" />
          <span>{t.habitsEmpty}</span>
        </button>
      ) : (
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
          {/* Desktop/wide day headers */}
          <div className="hidden grid-cols-[1fr_auto] items-center gap-2 px-2 text-[10px] font-semibold text-[var(--text-muted)] @sm:grid">
            <span />
            <div className="grid grid-cols-7 gap-1.5">
              {dayHeaders.map((d) => (
                <span
                  key={d.key}
                  className={`flex h-5 w-6 items-center justify-center rounded-full ${
                    d.isToday
                      ? 'bg-[var(--accent)] font-bold text-[var(--accent-fg)] shadow-xs'
                      : ''
                  }`}
                >
                  {d.label}
                </span>
              ))}
            </div>
          </div>

          {habits.map((habit) => {
            const streak = calcStreak(habit.completedDates)
            return (
              <div
                key={habit.id}
                className="flex flex-col gap-2 rounded-xl bg-[var(--surface-subtle)]/60 p-2 @sm:grid @sm:grid-cols-[1fr_auto] @sm:items-center @sm:gap-2"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-xs font-medium text-[var(--text)]">
                    {habit.name}
                  </span>
                  {streak > 0 && (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                      <Flame className="h-2.5 w-2.5" />
                      {streak}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-7 gap-1 @sm:gap-1.5">
                  {dayHeaders.map((d) => {
                    const checked = habit.completedDates.includes(d.key)
                    return (
                      <div
                        key={d.key}
                        className="flex flex-col items-center gap-1"
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-semibold @sm:hidden ${
                            d.isToday
                              ? 'bg-[var(--accent)] font-bold text-[var(--accent-fg)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {d.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleDate(habit.id, d.key)}
                          className={`flex h-6 w-6 items-center justify-center rounded-lg border transition ${
                            checked
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                              : d.isToday
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-[var(--accent)]/40 hover:bg-[var(--accent)]/20'
                                : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]'
                          } ${
                            checked && d.isToday
                              ? 'ring-2 ring-[var(--accent)]/45 ring-offset-1 ring-offset-[var(--surface)]'
                              : ''
                          }`}
                        >
                          {checked && (
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Habits Settings Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.habitsSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleAdd} className="flex gap-1.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.habitPlaceholder}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.add}
          </button>
        </form>

        {habits.length > 0 && (
          <div className="space-y-2 border-t border-[var(--border)] pt-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.manageItemsLabel}
            </label>
            <div className="space-y-1.5">
              {habits.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[var(--text)]">
                    {h.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeHabit(h.id)}
                    aria-label="Delete habit"
                    className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </WidgetSettingsModal>
    </div>
  )
}
