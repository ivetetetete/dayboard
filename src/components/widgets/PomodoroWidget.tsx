import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type { PomodoroConfig } from '../../types'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface PomodoroWidgetProps {
  config: PomodoroConfig
  colSpan: number
  rowSpan: number
  t: Translations
  onUpdateConfig: (next: PomodoroConfig) => void
}

type Mode = 'focus' | 'short' | 'long'

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    const ctx = new AudioCtx()
    const notes = [523.25, 659.25, 783.99]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const start = ctx.currentTime + i * 0.14
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.5)
    })
  } catch {
    // Ignore if audio context is blocked
  }
}

export function PomodoroWidget({
  config,
  rowSpan,
  t,
  onUpdateConfig,
}: PomodoroWidgetProps) {
  const isCompactHeight = rowSpan === 1
  const [mode, setMode] = useState<Mode>('focus')
  const [running, setRunning] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const totalSecondsForMode = (m: Mode) => {
    if (m === 'short') return Math.max(1, config.shortBreakMinutes) * 60
    if (m === 'long') return Math.max(1, config.longBreakMinutes) * 60
    return Math.max(1, config.focusMinutes) * 60
  }

  const [secondsLeft, setSecondsLeft] = useState(() =>
    totalSecondsForMode('focus'),
  )
  const soundRef = useRef(config.soundEnabled)
  soundRef.current = config.soundEnabled

  useEffect(() => {
    setRunning(false)
    setSecondsLeft(totalSecondsForMode(mode))
  }, [
    mode,
    config.focusMinutes,
    config.shortBreakMinutes,
    config.longBreakMinutes,
  ])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          if (soundRef.current) playChime()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  useEffect(() => {
    if (!fullscreen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modalOpen) exitFullscreen()
    }
    const onFsChange = () => {
      if (!document.fullscreenElement) setFullscreen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('fullscreenchange', onFsChange)
    }
  }, [fullscreen, modalOpen])

  const enterFullscreen = () => {
    setFullscreen(true)
    try {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } catch {
      // Fallback to viewport overlay
    }
  }

  const exitFullscreen = () => {
    setFullscreen(false)
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {})
      }
    } catch {
      // Ignore
    }
  }

  const total = totalSecondsForMode(mode)
  const progress = total > 0 ? ((total - secondsLeft) / total) * 100 : 0
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  const handleToggleRun = () => {
    if (secondsLeft === 0) setSecondsLeft(total)
    setRunning((r) => !r)
  }

  const handleReset = () => {
    setRunning(false)
    setSecondsLeft(total)
  }

  const modeTabs = (
    <div
      className={`flex items-center rounded-xl bg-[var(--surface-subtle)] ${
        isCompactHeight ? 'gap-0.5 p-0.5' : 'gap-1 p-1'
      }`}
    >
      {(
        [
          ['focus', t.focusMode],
          ['short', t.shortBreak],
          ['long', t.longBreak],
        ] as const
      ).map(([m, label]) => (
        <button
          key={m}
          type="button"
          onClick={() => setMode(m)}
          className={`rounded-lg font-semibold transition ${
            isCompactHeight
              ? 'px-1.5 py-0.5 text-[10px]'
              : 'px-2 py-1 text-[11px] @sm:px-2.5'
          } ${
            mode === m
              ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )

  return (
    <div
      className={`group/pomo relative flex h-full flex-col items-center justify-between overflow-hidden ${
        isCompactHeight ? 'gap-1' : 'gap-2'
      }`}
    >
      <div className="absolute right-0 top-0 z-10 flex items-center gap-1 opacity-0 transition group-hover/pomo:opacity-100 focus-within:opacity-100">
        <button
          type="button"
          onClick={enterFullscreen}
          title={t.enterFullscreen}
          aria-label={t.enterFullscreen}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 text-[var(--text-muted)] shadow-xs transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <WidgetSettingsButton
          onClick={() => setModalOpen(true)}
          title={t.pomodoroSettingsTitle}
        />
      </div>

      {modeTabs}

      {isCompactHeight ? (
        <div className="flex w-full items-center justify-center gap-2.5">
          <div className="flex flex-col items-center">
            <div className="font-display text-2xl font-bold leading-none tabular-nums tracking-tight text-[var(--text)] @xs:text-3xl">
              {mins}:{secs}
            </div>
            <div className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleToggleRun}
              aria-label={running ? t.pause : t.start}
              title={running ? t.pause : t.start}
              className="inline-flex h-7 items-center gap-1 rounded-xl bg-[var(--accent)] px-2.5 text-[11px] font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
            >
              {running ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span className="hidden @xs:inline">
                {running ? t.pause : t.start}
              </span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label={t.reset}
              title={t.reset}
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--surface-subtle)] text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center">
            <div className="font-display text-4xl font-bold leading-none tabular-nums tracking-tight text-[var(--text)] @xs:text-5xl @sm:text-6xl">
              {mins}:{secs}
            </div>
            <div className="mt-2.5 h-1.5 w-36 overflow-hidden rounded-full bg-[var(--surface-subtle)] @sm:w-48">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleRun}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  {t.pause}
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  {t.start}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label={t.reset}
              title={t.reset}
              className="rounded-xl bg-[var(--surface-subtle)] p-2 text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      {/* Fullscreen Focus Overlay */}
      {fullscreen &&
        createPortal(
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg)] p-6 text-[var(--text)]">
            <div className="absolute right-6 top-6 flex items-center gap-2">
              <WidgetSettingsButton
                onClick={() => setModalOpen(true)}
                title={t.pomodoroSettingsTitle}
                className="p-2.5"
              />
              <button
                type="button"
                onClick={exitFullscreen}
                title={t.exitFullscreen}
                aria-label={t.exitFullscreen}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 text-[var(--text-muted)] shadow-xs transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-8">
              <div className="scale-110">{modeTabs}</div>

              <div className="font-display text-7xl font-bold leading-none tabular-nums tracking-tight sm:text-9xl">
                {mins}:{secs}
              </div>

              <div className="h-2.5 w-64 overflow-hidden rounded-full bg-[var(--surface-subtle)] sm:w-96">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleRun}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-7 py-3.5 text-base font-semibold text-[var(--accent-fg)] shadow-md transition hover:opacity-90"
                >
                  {running ? (
                    <>
                      <Pause className="h-5 w-5" />
                      {t.pause}
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5" />
                      {t.start}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label={t.reset}
                  title={t.reset}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-[var(--text-muted)] transition hover:text-[var(--text)]"
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      <WidgetSettingsModal
        open={modalOpen}
        title={t.pomodoroSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        <div className="grid grid-cols-3 gap-2">
          <NumberField
            label={t.focusMinutesLabel}
            value={config.focusMinutes}
            onChange={(focusMinutes) =>
              onUpdateConfig({ ...config, focusMinutes })
            }
          />
          <NumberField
            label={t.shortBreakMinutesLabel}
            value={config.shortBreakMinutes}
            onChange={(shortBreakMinutes) =>
              onUpdateConfig({ ...config, shortBreakMinutes })
            }
          />
          <NumberField
            label={t.longBreakMinutesLabel}
            value={config.longBreakMinutes}
            onChange={(longBreakMinutes) =>
              onUpdateConfig({ ...config, longBreakMinutes })
            }
          />
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdateConfig({ ...config, soundEnabled: !config.soundEnabled })
          }
          className="flex w-full items-center justify-between rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--text)]"
        >
          <span>{t.soundLabel}</span>
          <span
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
              config.soundEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                config.soundEnabled ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
      </WidgetSettingsModal>
    </div>
  )
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (n: number) => void
}) {
  return (
    <label className="space-y-1">
      <span className="block truncate text-[11px] font-medium text-[var(--text-muted)]">
        {label}
      </span>
      <input
        type="number"
        min={1}
        max={90}
        value={value}
        onChange={(e) =>
          onChange(Math.max(1, Math.min(90, Number(e.target.value) || 1)))
        }
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-center text-sm font-semibold text-[var(--text)] outline-none focus:border-[var(--accent)]"
      />
    </label>
  )
}
