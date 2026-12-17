import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Check,
  CloudRain,
  Frown,
  Laugh,
  Meh,
  Pencil,
  Send,
  Smile,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import { LOCALE_MAP, type Translations } from '../../i18n/translations'
import type { Language, MoodEntry, MoodLevel } from '../../types'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface MoodWidgetProps {
  entries: MoodEntry[]
  colSpan: number
  rowSpan: number
  language: Language
  t: Translations
  onUpdateEntries: (next: MoodEntry[]) => void
}

interface MoodOption {
  level: MoodLevel
  icon: LucideIcon
  labelKey:
    | 'moodLevel1'
    | 'moodLevel2'
    | 'moodLevel3'
    | 'moodLevel4'
    | 'moodLevel5'
  activeClass: string
  dotClass: string
  badgeClass: string
}

const MOOD_OPTIONS: MoodOption[] = [
  {
    level: 1,
    icon: CloudRain,
    labelKey: 'moodLevel1',
    activeClass: 'border-rose-500/60 bg-rose-500/15 text-rose-500',
    dotClass: 'bg-rose-500',
    badgeClass: 'bg-rose-500/15 text-rose-500',
  },
  {
    level: 2,
    icon: Frown,
    labelKey: 'moodLevel2',
    activeClass: 'border-orange-500/60 bg-orange-500/15 text-orange-500',
    dotClass: 'bg-orange-500',
    badgeClass: 'bg-orange-500/15 text-orange-500',
  },
  {
    level: 3,
    icon: Meh,
    labelKey: 'moodLevel3',
    activeClass: 'border-amber-500/60 bg-amber-500/15 text-amber-500',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-500/15 text-amber-500',
  },
  {
    level: 4,
    icon: Smile,
    labelKey: 'moodLevel4',
    activeClass: 'border-teal-500/60 bg-teal-500/15 text-teal-500',
    dotClass: 'bg-teal-500',
    badgeClass: 'bg-teal-500/15 text-teal-500',
  },
  {
    level: 5,
    icon: Laugh,
    labelKey: 'moodLevel5',
    activeClass: 'border-emerald-500/60 bg-emerald-500/15 text-emerald-500',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-500/15 text-emerald-500',
  },
]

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

function getMoodOption(level: MoodLevel): MoodOption {
  return MOOD_OPTIONS.find((m) => m.level === level) ?? MOOD_OPTIONS[2]
}

export function MoodWidget({
  entries,
  rowSpan,
  language,
  t,
  onUpdateEntries,
}: MoodWidgetProps) {
  const locale = LOCALE_MAP[language]
  const todayKey = useMemo(() => toDateKey(new Date()), [])
  const weekDates = useMemo(() => getCurrentWeekDates(), [])
  const [selectedDate, setSelectedDate] = useState<string>(todayKey)
  const [modalOpen, setModalOpen] = useState(false)

  const isCompactHeight = rowSpan === 1

  const entryByDate = useMemo(() => {
    const map = new Map<string, MoodEntry>()
    for (const e of entries) {
      map.set(e.date, e)
    }
    return map
  }, [entries])

  const savedEntry = entryByDate.get(selectedDate)

  const [draftLevel, setDraftLevel] = useState<MoodLevel | null>(
    savedEntry?.level ?? null,
  )
  const [draftNote, setDraftNote] = useState<string>(savedEntry?.note ?? '')
  const [isEditing, setIsEditing] = useState<boolean>(!savedEntry)
  const [justSaved, setJustSaved] = useState<boolean>(false)

  useEffect(() => {
    const existing = entryByDate.get(selectedDate)
    setDraftLevel(existing?.level ?? null)
    setDraftNote(existing?.note ?? '')
    setIsEditing(!existing)
    setJustSaved(false)
  }, [selectedDate, entryByDate])

  const weekDays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
    return weekDates.map((d) => {
      const key = toDateKey(d)
      return {
        key,
        label: fmt.format(d).toUpperCase(),
        isToday: key === todayKey,
        entry: entryByDate.get(key),
      }
    })
  }, [locale, weekDates, todayKey, entryByDate])

  const loggedThisWeek = useMemo(
    () => weekDays.filter((d) => Boolean(d.entry)).length,
    [weekDays],
  )

  const formatDateLabel = (dateKey: string) => {
    if (dateKey === todayKey) return t.today
    const [y, m, d] = dateKey.split('-').map(Number)
    const dt = new Date(y, (m || 1) - 1, d || 1)
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(dt)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!draftLevel) return
    const nextEntry: MoodEntry = {
      date: selectedDate,
      level: draftLevel,
      note: draftNote.trim() || undefined,
      updatedAt: Date.now(),
    }
    const others = entries.filter((item) => item.date !== selectedDate)
    onUpdateEntries([nextEntry, ...others])
    setIsEditing(false)
    setJustSaved(true)
    window.setTimeout(() => setJustSaved(false), 2200)
  }

  const removeEntry = (date: string) => {
    onUpdateEntries(entries.filter((e) => e.date !== date))
  }

  const sortedHistory = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30),
    [entries],
  )

  const savedOption = savedEntry ? getMoodOption(savedEntry.level) : null
  const draftOption = draftLevel ? getMoodOption(draftLevel) : null

  const renderWeekStrip = () => (
    <div className="space-y-1.5 rounded-xl bg-[var(--surface-subtle)]/55 p-2">
      <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--text-muted)]">
        <span>{t.moodWeekSummary}</span>
        <span>{t.moodLoggedDays(loggedThisWeek)}</span>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day) => {
          const opt = day.entry ? getMoodOption(day.entry.level) : null
          const isSelected = day.key === selectedDate
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => setSelectedDate(day.key)}
              title={`${formatDateLabel(day.key)}${opt ? ` · ${t[opt.labelKey]}` : ''}`}
              className={`flex flex-col items-center gap-1 rounded-lg py-1 transition ${
                isSelected
                  ? 'bg-[var(--surface)] ring-1 ring-[var(--accent)]'
                  : 'hover:bg-[var(--surface)]/60'
              }`}
            >
              <span
                className={`text-[9px] font-semibold ${
                  day.isToday
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {day.label}
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full transition ${
                  opt
                    ? opt.dotClass
                    : 'border border-[var(--border)] bg-[var(--surface)]'
                }`}
              />
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="group/mood relative flex h-full flex-col justify-between gap-2">
      {isCompactHeight ? (
        /* Compact 1-row layout: quick mood tap or saved badge + button to open full Mood Modal */
        <>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-semibold text-[var(--text)]">
              {selectedDate === todayKey
                ? t.moodPrompt
                : formatDateLabel(selectedDate)}
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              title={t.moodLogTitle}
              aria-label={t.moodLogTitle}
              className="inline-flex h-6 shrink-0 items-center gap-1 rounded-lg bg-[var(--surface-subtle)] px-2 text-[11px] font-medium text-[var(--text-muted)] transition hover:text-[var(--accent)]"
            >
              <Pencil className="h-3 w-3" />
              <span>{t.moodEdit}</span>
            </button>
          </div>

          {!isEditing && savedEntry && savedOption ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="flex flex-1 items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/60 px-2.5 py-1.5 text-left transition hover:border-[var(--accent)]"
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${savedOption.badgeClass}`}
              >
                <savedOption.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-[var(--text)]">
                  {t[savedOption.labelKey]}
                </div>
                {savedEntry.note && (
                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                    {savedEntry.note}
                  </p>
                )}
              </div>
            </button>
          ) : (
            <div className="grid flex-1 grid-cols-5 items-center gap-1.5">
              {MOOD_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const selected = draftLevel === opt.level
                return (
                  <button
                    key={opt.level}
                    type="button"
                    onClick={() => {
                      setDraftLevel(opt.level)
                      setModalOpen(true)
                    }}
                    title={t[opt.labelKey]}
                    aria-label={t[opt.labelKey]}
                    className={`flex h-10 items-center justify-center rounded-xl border transition ${
                      selected
                        ? `${opt.activeClass} shadow-xs`
                        : 'border-[var(--border)] bg-[var(--surface-subtle)]/70 text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                )
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <WidgetSettingsButton
            onClick={() => setModalOpen(true)}
            title={t.moodSettingsTitle}
            className="absolute right-0 top-0 z-10 opacity-0 group-hover/mood:opacity-100 focus:opacity-100"
          />

          {/* Header prompt / status */}
          <div className="flex items-center justify-between gap-2 pr-7">
            <p className="truncate text-xs font-semibold text-[var(--text)] @sm:text-sm">
              {selectedDate === todayKey
                ? t.moodPrompt
                : formatDateLabel(selectedDate)}
            </p>
            {justSaved ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                <Check className="h-3 w-3" />
                {t.moodSaved}
              </span>
            ) : !isEditing && savedOption ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] transition hover:text-[var(--accent)]"
              >
                <Pencil className="h-2.5 w-2.5" />
                {t.moodEdit}
              </button>
            ) : draftOption ? (
              <span
                className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${draftOption.badgeClass}`}
              >
                {t[draftOption.labelKey]}
              </span>
            ) : null}
          </div>

          {/* Main area: either Saved Card or Entry Form */}
          {!isEditing && savedEntry && savedOption ? (
            <div className="flex flex-1 flex-col justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/60 p-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${savedOption.badgeClass}`}
                >
                  <savedOption.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[var(--text)]">
                    {t[savedOption.labelKey]}
                  </div>
                  {savedEntry.note && (
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {savedEntry.note}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              {/* 5 Mood selector buttons */}
              <div className="grid grid-cols-5 gap-1.5">
                {MOOD_OPTIONS.map((opt) => {
                  const Icon = opt.icon
                  const selected = draftLevel === opt.level
                  return (
                    <button
                      key={opt.level}
                      type="button"
                      onClick={() => setDraftLevel(opt.level)}
                      title={t[opt.labelKey]}
                      aria-label={t[opt.labelKey]}
                      aria-pressed={selected}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 transition ${
                        selected
                          ? `${opt.activeClass} scale-[1.03] shadow-xs`
                          : 'border-[var(--border)] bg-[var(--surface-subtle)]/70 text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="hidden truncate text-[10px] font-medium @sm:block">
                        {t[opt.labelKey]}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Note input + Submit button */}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder={t.moodNotePlaceholder}
                  maxLength={120}
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/70 px-3 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
                />
                <button
                  type="submit"
                  disabled={!draftLevel}
                  title={t.moodSave}
                  className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span className="hidden @sm:inline">{t.moodSave}</span>
                </button>
              </div>
            </form>
          )}

          {/* Weekly overview */}
          {renderWeekStrip()}
        </>
      )}

      {/* Full Mood Log & History Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.moodLogTitle}
        closeLabel={t.close}
        maxWidthClass="max-w-md"
        onClose={() => setModalOpen(false)}
      >
        {/* Week day picker */}
        {renderWeekStrip()}

        {/* Log / Edit Mood form for selectedDate */}
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text)]">
              {selectedDate === todayKey
                ? t.moodPrompt
                : formatDateLabel(selectedDate)}
            </span>
            {justSaved ? (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                <Check className="h-3 w-3" />
                {t.moodSaved}
              </span>
            ) : draftOption ? (
              <span
                className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${draftOption.badgeClass}`}
              >
                {t[draftOption.labelKey]}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {MOOD_OPTIONS.map((opt) => {
              const Icon = opt.icon
              const selected = draftLevel === opt.level
              return (
                <button
                  key={opt.level}
                  type="button"
                  onClick={() => setDraftLevel(opt.level)}
                  title={t[opt.labelKey]}
                  aria-label={t[opt.labelKey]}
                  aria-pressed={selected}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 transition ${
                    selected
                      ? `${opt.activeClass} scale-[1.03] shadow-xs`
                      : 'border-[var(--border)] bg-[var(--surface-subtle)]/70 text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="truncate text-[10px] font-medium">
                    {t[opt.labelKey]}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder={t.moodNotePlaceholder}
              maxLength={120}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={!draftLevel}
              className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              {t.moodSave}
            </button>
          </div>
        </form>

        {/* Mood History */}
        <div className="space-y-3 border-t border-[var(--border)] pt-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.moodHistoryLabel}
            </label>
            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => onUpdateEntries([])}
                className="text-xs font-medium text-rose-500 transition hover:underline"
              >
                {t.moodClearHistory}
              </button>
            )}
          </div>

          {sortedHistory.length === 0 ? (
            <p className="py-3 text-center text-xs text-[var(--text-muted)]">
              {t.moodHistoryEmpty}
            </p>
          ) : (
            <div className="max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
              {sortedHistory.map((entry) => {
                const opt = getMoodOption(entry.level)
                const Icon = opt.icon
                return (
                  <div
                    key={entry.date}
                    className="flex items-center justify-between gap-2.5 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${opt.badgeClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[var(--text)]">
                            {t[opt.labelKey]}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            · {formatDateLabel(entry.date)}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeEntry(entry.date)}
                      aria-label="Delete entry"
                      className="shrink-0 rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </WidgetSettingsModal>
    </div>
  )
}
