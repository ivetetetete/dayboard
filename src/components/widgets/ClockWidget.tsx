import { useEffect, useState } from 'react'
import { LOCALE_MAP, type Translations } from '../../i18n/translations'
import type { ClockConfig, ClockVisualStyle, Language } from '../../types'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface ClockWidgetProps {
  config: ClockConfig
  colSpan: number
  rowSpan: number
  language: Language
  t: Translations
  onUpdateConfig: (next: ClockConfig) => void
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function AnimatedDigit({
  char,
  styleVariant,
  small = false,
  compact = false,
}: {
  char: string
  styleVariant: ClockVisualStyle
  small?: boolean
  compact?: boolean
}) {
  if (styleVariant === 'digital') {
    return (
      <span
        className={`relative inline-flex items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] font-display font-bold tabular-nums text-[var(--text)] shadow-xs ${
          small
            ? compact
              ? 'h-7 w-6 text-lg'
              : 'h-10 w-8 text-2xl @sm:h-12 @sm:w-9 @sm:text-3xl @md:h-14 @md:w-11 @md:text-4xl'
            : compact
              ? 'h-11 w-8 text-3xl @sm:h-12 @sm:w-9 @sm:text-4xl'
              : 'h-16 w-12 text-5xl @xs:h-20 @xs:w-14 @xs:text-6xl @sm:h-24 @sm:w-[4.5rem] @sm:text-7xl @md:h-28 @md:w-[5.5rem] @md:text-8xl @lg:h-32 @lg:w-[6.25rem] @lg:text-[6.5rem]'
        }`}
        style={{ perspective: '240px' }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[var(--border)] opacity-70"
        />
        <span key={char} className="clock-digit-anim relative z-10 leading-none">
          {char}
        </span>
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden font-display tabular-nums leading-none tracking-tight text-[var(--text)] ${
        styleVariant === 'minimal' ? 'font-medium' : 'font-bold'
      } ${
        small
          ? compact
            ? 'text-lg opacity-70'
            : 'text-2xl opacity-70 @sm:text-3xl @md:text-4xl'
          : compact
            ? 'text-4xl @sm:text-5xl'
            : 'text-6xl @xs:text-7xl @sm:text-8xl @md:text-9xl @lg:text-[8.5rem]'
      }`}
      style={{ perspective: '240px' }}
    >
      <span key={char} className="clock-digit-anim">
        {char}
      </span>
    </span>
  )
}

export function ClockWidget({
  config,
  rowSpan,
  language,
  t,
  onUpdateConfig,
}: ClockWidgetProps) {
  const isCompactHeight = rowSpan === 1
  const [now, setNow] = useState(() => new Date())
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const visualStyle: ClockVisualStyle = config.visualStyle ?? 'digital'
  const showGreeting = config.showGreeting ?? true
  const showDate = config.showDate ?? true

  const locale = LOCALE_MAP[language]
  const rawHour = now.getHours()
  const period = rawHour >= 12 ? 'PM' : 'AM'
  const displayHour = config.use24h ? rawHour : rawHour % 12 || 12

  const hh = pad2(displayHour)
  const mm = pad2(now.getMinutes())
  const ss = pad2(now.getSeconds())

  const greeting =
    rawHour < 12
      ? t.goodMorning
      : rawHour < 20
        ? t.goodAfternoon
        : t.goodEvening

  const dateString = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)
  const capitalizedDate =
    dateString.charAt(0).toUpperCase() + dateString.slice(1)

  return (
    <div className="group/clock relative flex h-full w-full flex-col items-center justify-center text-center">
      <WidgetSettingsButton
        onClick={() => setModalOpen(true)}
        title={t.clockSettingsTitle}
        className="absolute right-0 top-0 z-10 opacity-0 group-hover/clock:opacity-100 focus:opacity-100"
      />

      {showGreeting && (
        <p
          className={`font-medium text-[var(--text-muted)] ${
            isCompactHeight
              ? 'mb-1 text-[11px]'
              : 'mb-2 text-xs @sm:mb-3 @sm:text-sm'
          }`}
        >
          {greeting}
          {config.greetingName ? (
            <span className="font-semibold text-[var(--text)]">
              , {config.greetingName}
            </span>
          ) : null}
        </p>
      )}

      <div className="flex flex-wrap items-baseline justify-center gap-1 @sm:gap-1.5">
        <div className="flex items-center gap-1">
          <AnimatedDigit
            char={hh[0]}
            styleVariant={visualStyle}
            compact={isCompactHeight}
          />
          <AnimatedDigit
            char={hh[1]}
            styleVariant={visualStyle}
            compact={isCompactHeight}
          />
        </div>

        <span
          className={`clock-colon-pulse font-display font-bold text-[var(--accent)] ${
            isCompactHeight
              ? 'mx-0.5 text-2xl @sm:text-3xl'
              : visualStyle === 'digital'
                ? 'mx-0.5 text-4xl @sm:text-6xl @md:text-7xl @lg:text-8xl'
                : 'mx-0.5 text-5xl @sm:text-7xl @md:text-8xl @lg:text-9xl'
          }`}
        >
          :
        </span>

        <div className="flex items-center gap-1">
          <AnimatedDigit
            char={mm[0]}
            styleVariant={visualStyle}
            compact={isCompactHeight}
          />
          <AnimatedDigit
            char={mm[1]}
            styleVariant={visualStyle}
            compact={isCompactHeight}
          />
        </div>

        {config.showSeconds && (
          <div className="ml-1 flex items-center gap-0.5 self-end pb-1 @sm:ml-1.5 @sm:gap-1">
            <span
              className={`font-display font-bold text-[var(--text-muted)] ${
                isCompactHeight ? 'text-sm' : 'text-lg @sm:text-2xl'
              }`}
            >
              :
            </span>
            <AnimatedDigit
              char={ss[0]}
              styleVariant={visualStyle}
              small
              compact={isCompactHeight}
            />
            <AnimatedDigit
              char={ss[1]}
              styleVariant={visualStyle}
              small
              compact={isCompactHeight}
            />
          </div>
        )}

        {!config.use24h && (
          <span className="ml-1.5 self-end pb-1 text-[11px] font-bold tracking-wider text-[var(--accent)] @sm:text-sm">
            {period}
          </span>
        )}
      </div>

      {showDate && (
        <p
          className={`font-medium text-[var(--text-muted)] ${
            isCompactHeight
              ? 'mt-1 truncate text-[11px]'
              : 'mt-2.5 text-xs @sm:mt-3.5 @sm:text-sm'
          }`}
        >
          {capitalizedDate}
        </p>
      )}

      <WidgetSettingsModal
        open={modalOpen}
        title={t.clockSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        {/* Visual Style */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.clockStyleLabel}
          </label>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--surface-subtle)] p-1">
            {(
              [
                ['digital', t.clockStyleDigital],
                ['clean', t.clockStyleClean],
                ['minimal', t.clockStyleMinimal],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateConfig({ ...config, visualStyle: id })}
                className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                  visualStyle === id
                    ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* 24h / 12h */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.clockFormatLabel}
          </label>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-subtle)] p-1">
            <button
              type="button"
              onClick={() => onUpdateConfig({ ...config, use24h: true })}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                config.use24h
                  ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {t.format24h}
            </button>
            <button
              type="button"
              onClick={() => onUpdateConfig({ ...config, use24h: false })}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                !config.use24h
                  ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {t.format12h}
            </button>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2">
          <ToggleRow
            label={t.clockSecondsLabel}
            checked={config.showSeconds}
            onChange={(showSeconds) =>
              onUpdateConfig({ ...config, showSeconds })
            }
          />
          <ToggleRow
            label={t.clockDateLabel}
            checked={showDate}
            onChange={(next) => onUpdateConfig({ ...config, showDate: next })}
          />
          <ToggleRow
            label={t.clockGreetingLabel}
            checked={showGreeting}
            onChange={(next) =>
              onUpdateConfig({ ...config, showGreeting: next })
            }
          />
        </div>

        {showGreeting && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.yourNamePlaceholder}
            </label>
            <input
              type="text"
              value={config.greetingName}
              placeholder={t.yourNamePlaceholder}
              onChange={(e) =>
                onUpdateConfig({ ...config, greetingName: e.target.value })
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
            />
          </div>
        )}
      </WidgetSettingsModal>
    </div>
  )
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs font-medium text-[var(--text)] transition hover:opacity-90"
    >
      <span>{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  )
}
