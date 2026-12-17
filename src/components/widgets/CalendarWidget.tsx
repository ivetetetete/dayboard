import { useMemo, useState, type FormEvent } from 'react'
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { LOCALE_MAP, type Translations } from '../../i18n/translations'
import type { CalendarEvent, Language } from '../../types'
import { WidgetSettingsModal } from '../WidgetSettingsModal'

interface CalendarWidgetProps {
  events: CalendarEvent[]
  colSpan: number
  rowSpan: number
  language: Language
  t: Translations
  onUpdateEvents: (next: CalendarEvent[]) => void
}

function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function CalendarWidget({
  events,
  colSpan,
  rowSpan,
  language,
  t,
  onUpdateEvents,
}: CalendarWidgetProps) {
  const today = useMemo(() => new Date(), [])
  const todayKey = toDateKey(today)

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedKey, setSelectedKey] = useState(todayKey)
  const [newTitle, setNewTitle] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  const isTiny = rowSpan === 1
  const isCompactStack = !isTiny && colSpan === 1 && rowSpan === 2

  const locale = LOCALE_MAP[language]

  const monthLabel = useMemo(() => {
    const str = new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1))
    return str.charAt(0).toUpperCase() + str.slice(1)
  }, [locale, viewYear, viewMonth])

  const shortMonthLabel = useMemo(() => {
    const str = new Intl.DateTimeFormat(locale, {
      month: 'short',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1))
    return str.charAt(0).toUpperCase() + str.slice(1)
  }, [locale, viewYear, viewMonth])

  // Monday-first localized weekday headers
  const weekdays = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
    // 2024-01-01 is a Monday
    return Array.from({ length: 7 }, (_, i) =>
      formatter.format(new Date(2024, 0, 1 + i)).toUpperCase(),
    )
  }, [locale])

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1)
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    // Monday = 0 ... Sunday = 6
    const startOffset = (firstDay.getDay() + 6) % 7
    const cells: Array<{ date: Date; inMonth: boolean; key: string }> = []

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth, -i)
      cells.push({ date: d, inMonth: false, key: toDateKey(d) })
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day)
      cells.push({ date: d, inMonth: true, key: toDateKey(d) })
    }
    const remaining = (7 - (cells.length % 7)) % 7
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(viewYear, viewMonth + 1, i)
      cells.push({ date: d, inMonth: false, key: toDateKey(d) })
    }
    return cells
  }, [viewYear, viewMonth])

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const ev of events) {
      const list = map.get(ev.date) ?? []
      list.push(ev)
      map.set(ev.date, list)
    }
    return map
  }, [events])

  const selectedEvents = eventsByDate.get(selectedKey) ?? []

  const selectedDateObj = useMemo(() => {
    const [y, m, d] = selectedKey.split('-').map(Number)
    return new Date(y, m - 1, d)
  }, [selectedKey])

  const selectedDateLabel = useMemo(() => {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
    }).format(selectedDateObj)
  }, [locale, selectedDateObj])

  const selectedWeekdayLabel = useMemo(() => {
    const str = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(
      selectedDateObj,
    )
    return str.charAt(0).toUpperCase() + str.slice(1)
  }, [locale, selectedDateObj])

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const jumpToday = () => {
    setViewYear(today.getFullYear())
    setViewMonth(today.getMonth())
    setSelectedKey(todayKey)
  }

  const handleSelectDateInput = (value: string) => {
    if (!value) return
    setSelectedKey(value)
    const [y, m] = value.split('-').map(Number)
    if (y && m) {
      setViewYear(y)
      setViewMonth(m - 1)
    }
  }

  const handleAddEvent = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = newTitle.trim()
    if (!trimmed) return
    onUpdateEvents([
      ...events,
      { id: crypto.randomUUID(), date: selectedKey, title: trimmed },
    ])
    setNewTitle('')
  }

  const removeEvent = (id: string) => {
    if (editingId === id) {
      setEditingId(null)
      setEditingTitle('')
    }
    onUpdateEvents(events.filter((ev) => ev.id !== id))
  }

  const startEditEvent = (ev: CalendarEvent) => {
    setEditingId(ev.id)
    setEditingTitle(ev.title)
  }

  const saveEditEvent = () => {
    if (!editingId) return
    const trimmed = editingTitle.trim()
    if (trimmed) {
      onUpdateEvents(
        events.map((ev) =>
          ev.id === editingId ? { ...ev, title: trimmed } : ev,
        ),
      )
    }
    setEditingId(null)
    setEditingTitle('')
  }

  const renderEventsList = (alwaysShowActions = false) =>
    selectedEvents.length === 0 ? (
      <p className="text-xs text-[var(--text-muted)]">{t.noEventsDay}</p>
    ) : (
      selectedEvents.map((ev) => (
        <div
          key={ev.id}
          className="group flex items-center justify-between gap-1.5 rounded-lg bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs"
        >
          {editingId === ev.id ? (
            <>
              <input
                type="text"
                autoFocus
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveEditEvent()
                  if (e.key === 'Escape') {
                    setEditingId(null)
                    setEditingTitle('')
                  }
                }}
                className="min-w-0 flex-1 rounded-md border border-[var(--accent)] bg-[var(--surface)] px-1.5 py-0.5 text-xs text-[var(--text)] outline-none"
              />
              <button
                type="button"
                onClick={saveEditEvent}
                aria-label={t.addEvent}
                className="rounded p-0.5 text-[var(--accent)] hover:bg-[var(--surface)]"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null)
                  setEditingTitle('')
                }}
                aria-label={t.close}
                className="rounded p-0.5 text-[var(--text-muted)] hover:bg-[var(--surface)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <span
                onDoubleClick={() => startEditEvent(ev)}
                className="min-w-0 flex-1 truncate text-[var(--text)]"
              >
                {ev.title}
              </span>
              <div
                className={`flex shrink-0 items-center gap-1 transition ${
                  alwaysShowActions
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => startEditEvent(ev)}
                  aria-label="Edit event"
                  className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--accent)]"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => removeEvent(ev.id)}
                  aria-label="Delete event"
                  className="rounded p-0.5 text-[var(--text-muted)] hover:text-rose-500"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </>
          )}
        </div>
      ))
    )

  const renderCalendarGrid = (compactCells = false, onDayDoubleClick?: () => void) => (
    <div>
      <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold text-[var(--text-muted)] @sm:text-[11px]">
        {weekdays.map((day, idx) => (
          <div key={idx} className="py-0.5">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5 @sm:gap-1">
        {calendarCells.map((cell) => {
          const isToday = cell.key === todayKey
          const isSelected = cell.key === selectedKey
          const hasEvents = (eventsByDate.get(cell.key)?.length ?? 0) > 0

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => setSelectedKey(cell.key)}
              onDoubleClick={onDayDoubleClick}
              className={`relative flex flex-col items-center justify-center rounded-lg font-medium transition ${
                compactCells
                  ? 'h-6 text-[11px]'
                  : 'h-7 text-xs @sm:h-8 @md:h-9 @md:text-sm'
              } ${
                isSelected
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                  : isToday
                    ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                    : cell.inMonth
                      ? 'text-[var(--text)] hover:bg-[var(--surface-subtle)]'
                      : 'text-[var(--text-muted)] opacity-40 hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <span>{cell.date.getDate()}</span>
              {hasEvents && (
                <span
                  className={`absolute bottom-0.5 h-1 w-1 rounded-full ${
                    compactCells ? '' : '@sm:bottom-1'
                  } ${
                    isSelected ? 'bg-[var(--accent-fg)]' : 'bg-[var(--accent)]'
                  }`}
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <>
      {isTiny ? (
        /* Ultra-compact 1-row layout: date badge + today's events preview + quick modal buttons */
        <div className="flex h-full items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--accent-soft)] px-3 py-2 text-center transition hover:opacity-90"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
              {selectedWeekdayLabel}
            </span>
            <span className="font-display text-2xl font-extrabold leading-none text-[var(--accent)]">
              {selectedDateObj.getDate()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex min-w-0 flex-1 flex-col items-start justify-center gap-0.5 text-left"
          >
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">
              {shortMonthLabel}
            </span>
            {selectedEvents.length === 0 ? (
              <span className="truncate text-xs text-[var(--text-muted)]">
                {t.noEventsDay}
              </span>
            ) : (
              <span className="w-full truncate text-xs font-semibold text-[var(--text)]">
                {selectedEvents[0].title}
                {selectedEvents.length > 1
                  ? ` (+${selectedEvents.length - 1})`
                  : ''}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            title={t.newEventButton}
            aria-label={t.newEventButton}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="flex h-full flex-col gap-2 @lg:flex-row @lg:gap-5">
          {/* Left column: Month header + calendar grid */}
          <div
            className={`flex flex-col ${
              isCompactStack ? 'min-h-0 flex-1 justify-between gap-1.5' : 'gap-2.5'
            } @lg:w-3/5`}
          >
            {/* Month header */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate text-xs font-semibold text-[var(--text)] @sm:text-base">
                {isCompactStack ? shortMonthLabel : monthLabel}
              </span>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={jumpToday}
                  className="rounded-lg bg-[var(--surface-subtle)] px-1.5 py-1 text-[10px] font-medium text-[var(--text-muted)] transition hover:text-[var(--text)] @sm:px-2 @sm:text-[11px]"
                >
                  {t.today}
                </button>
                <button
                  type="button"
                  onClick={prevMonth}
                  className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-3.5 w-3.5 @sm:h-4 @sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-3.5 w-3.5 @sm:h-4 @sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  title={t.newEventButton}
                  aria-label={t.newEventButton}
                  className="ml-0.5 inline-flex items-center justify-center rounded-lg bg-[var(--accent)] p-1 text-[var(--accent-fg)] transition hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Days grid */}
            {renderCalendarGrid(isCompactStack, () => setModalOpen(true))}

            {/* Compact 1x2 footer bar: shows selected day summary & opens events modal */}
            {isCompactStack && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/80 px-2.5 py-1.5 text-left text-xs transition hover:border-[var(--accent)]"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="shrink-0 font-semibold text-[var(--accent)]">
                    {selectedDateLabel}
                  </span>
                  <span className="truncate text-[var(--text-muted)]">
                    {selectedEvents.length === 0
                      ? t.noEventsDay
                      : selectedEvents.length === 1
                        ? selectedEvents[0].title
                        : t.eventCount(selectedEvents.length)}
                  </span>
                </div>
                <Plus className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              </button>
            )}
          </div>

          {/* Inline selected day events (shown when widget has room: >=2 cols or >=3 rows) */}
          {!isCompactStack && (
            <div className="flex min-h-0 flex-1 flex-col gap-2 border-t border-[var(--border)] pt-2.5 @lg:border-l @lg:border-t-0 @lg:pl-5 @lg:pt-0">
              <div className="text-xs font-semibold text-[var(--text-muted)]">
                {t.eventsFor}{' '}
                <span className="text-[var(--text)]">{selectedDateLabel}</span>
              </div>

              <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
                {renderEventsList(false)}
              </div>

              <form onSubmit={handleAddEvent} className="flex gap-1.5">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.eventPlaceholder}
                  className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="submit"
                  disabled={!newTitle.trim()}
                  aria-label={t.addEvent}
                  className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Calendar Events Modal (always lets you add/edit/delete events without resizing) */}
      <WidgetSettingsModal
        open={modalOpen}
        title={`${t.eventsFor} ${selectedDateLabel}`}
        closeLabel={t.close}
        maxWidthClass="max-w-md"
        onClose={() => {
          setModalOpen(false)
          setEditingId(null)
          setEditingTitle('')
        }}
      >
        {/* In 1x1 tiny mode, also include the full month calendar inside the modal */}
        {isTiny && (
          <div className="space-y-2 border-b border-[var(--border)] pb-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text)]">
                {monthLabel}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={jumpToday}
                  className="rounded-lg bg-[var(--surface-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] transition hover:text-[var(--text)]"
                >
                  {t.today}
                </button>
                <button
                  type="button"
                  onClick={prevMonth}
                  className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            {renderCalendarGrid(false)}
          </div>
        )}

        {/* Quick date selector */}
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
          <input
            type="date"
            value={selectedKey}
            onChange={(e) => handleSelectDateInput(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text)] outline-none focus:border-[var(--accent)]"
          />
          {selectedKey !== todayKey && (
            <button
              type="button"
              onClick={jumpToday}
              className="shrink-0 rounded-xl bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              {t.today}
            </button>
          )}
        </div>

        {/* Add event form */}
        <form onSubmit={handleAddEvent} className="flex gap-1.5">
          <input
            type="text"
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={t.eventPlaceholder}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.add}
          </button>
        </form>

        {/* Events list for selected date */}
        <div className="max-h-56 space-y-1.5 overflow-y-auto pr-0.5">
          {renderEventsList(true)}
        </div>
      </WidgetSettingsModal>
    </>
  )
}
