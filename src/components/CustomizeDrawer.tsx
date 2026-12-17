import { useRef, useState } from 'react'
import {
  Bookmark,
  Calendar,
  Check,
  CheckSquare,
  Clock,
  CloudSun,
  Download,
  Flame,
  Hourglass,
  Image,
  LayoutGrid,
  Music2,
  Palette,
  PawPrint,
  Pencil,
  Plus,
  Quote,
  RotateCcw,
  Search,
  Smile,
  StickyNote,
  Timer,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import type { Translations } from '../i18n/translations'
import type { LayoutPreset } from '../store/useBoardState'
import { PALETTE_LIST } from '../themes/palettes'
import type {
  AppearanceSettings,
  BgStyle,
  CardStyle,
  Density,
  FontStyle,
  Language,
  RadiusStyle,
  WidgetInstance,
  WidgetType,
} from '../types'

interface CustomizeDrawerProps {
  open: boolean
  boardName: string
  language: Language
  editMode: boolean
  appearance: AppearanceSettings
  widgets: WidgetInstance[]
  t: Translations
  onClose: () => void
  onSetBoardName: (name: string) => void
  onSetLanguage: (lang: Language) => void
  onToggleEditMode: () => void
  onUpdateAppearance: (patch: Partial<AppearanceSettings>) => void
  onApplyPreset: (preset: LayoutPreset) => void
  onAddWidget: (type: WidgetType) => void
  onRemoveWidget: (id: string) => void
  canInstall: boolean
  onInstallApp: () => void
  onExport: () => void
  onImport: (json: string) => boolean
  onReset: () => void
}

type Tab = 'style' | 'layout' | 'widgets'

const LANGUAGES: Array<{ id: Language; label: string }> = [
  { id: 'es', label: 'ES' },
  { id: 'ca', label: 'CA' },
  { id: 'en', label: 'EN' },
]

export function CustomizeDrawer({
  open,
  boardName,
  language,
  editMode,
  appearance,
  widgets,
  t,
  onClose,
  onSetBoardName,
  onSetLanguage,
  onToggleEditMode,
  onUpdateAppearance,
  onApplyPreset,
  onAddWidget,
  onRemoveWidget,
  canInstall,
  onInstallApp,
  onExport,
  onImport,
  onReset,
}: CustomizeDrawerProps) {
  const [tab, setTab] = useState<Tab>('style')
  const [editingTitle, setEditingTitle] = useState(false)
  const [widgetQuery, setWidgetQuery] = useState('')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!open) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const ok = onImport(String(reader.result ?? ''))
      setStatusMessage(ok ? t.importSuccess : t.importError)
      window.setTimeout(() => setStatusMessage(null), 3000)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleReset = () => {
    if (window.confirm(t.resetConfirm)) {
      onReset()
    }
  }

  const widgetOptions: Array<{
    type: WidgetType
    label: string
    desc: string
    icon: typeof Clock
  }> = [
    {
      type: 'clock',
      label: t.widgetClock,
      desc: t.widgetClockDesc,
      icon: Clock,
    },
    {
      type: 'todo',
      label: t.widgetTodo,
      desc: t.widgetTodoDesc,
      icon: CheckSquare,
    },
    {
      type: 'calendar',
      label: t.widgetCalendar,
      desc: t.widgetCalendarDesc,
      icon: Calendar,
    },
    {
      type: 'weather',
      label: t.widgetWeather,
      desc: t.widgetWeatherDesc,
      icon: CloudSun,
    },
    {
      type: 'notes',
      label: t.widgetNotes,
      desc: t.widgetNotesDesc,
      icon: StickyNote,
    },
    {
      type: 'pomodoro',
      label: t.widgetPomodoro,
      desc: t.widgetPomodoroDesc,
      icon: Timer,
    },
    {
      type: 'bookmarks',
      label: t.widgetBookmarks,
      desc: t.widgetBookmarksDesc,
      icon: Bookmark,
    },
    {
      type: 'habits',
      label: t.widgetHabits,
      desc: t.widgetHabitsDesc,
      icon: Flame,
    },
    {
      type: 'countdown',
      label: t.widgetCountdown,
      desc: t.widgetCountdownDesc,
      icon: Hourglass,
    },
    {
      type: 'photo',
      label: t.widgetPhoto,
      desc: t.widgetPhotoDesc,
      icon: Image,
    },
    {
      type: 'quote',
      label: t.widgetQuote,
      desc: t.widgetQuoteDesc,
      icon: Quote,
    },
    {
      type: 'spotify',
      label: t.widgetSpotify,
      desc: t.widgetSpotifyDesc,
      icon: Music2,
    },
    {
      type: 'search',
      label: t.widgetSearch,
      desc: t.widgetSearchDesc,
      icon: Search,
    },
    {
      type: 'mood',
      label: t.widgetMood,
      desc: t.widgetMoodDesc,
      icon: Smile,
    },
    {
      type: 'pet',
      label: t.widgetPet,
      desc: t.widgetPetDesc,
      icon: PawPrint,
    },
  ]

  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')

  const normalizedQuery = normalize(widgetQuery.trim())
  const filteredWidgets = normalizedQuery
    ? widgetOptions.filter(
        (w) =>
          normalize(w.label).includes(normalizedQuery) ||
          normalize(w.desc).includes(normalizedQuery),
      )
    : widgetOptions

  return (
    <div className="fixed inset-0 z-50 flex justify-start">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Left Sidebar Menu */}
      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col border-r border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-2xl">
        {/* Brand & close */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div className="min-w-0">
              {editingTitle ? (
                <input
                  type="text"
                  autoFocus
                  value={boardName}
                  onChange={(e) => onSetBoardName(e.target.value)}
                  onBlur={() => setEditingTitle(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Escape') {
                      setEditingTitle(false)
                    }
                  }}
                  className="font-display w-full rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-base font-bold text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingTitle(true)}
                  className="group flex items-center gap-1.5 text-left"
                >
                  <span className="font-display truncate text-base font-bold">
                    {boardName || 'Dayboard'}
                  </span>
                  <Pencil className="h-3 w-3 shrink-0 text-[var(--text-muted)] opacity-0 transition group-hover:opacity-80" />
                </button>
              )}
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {t.appTagline}
              </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-xl p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Optional PWA Install CTA when supported by browser */}
        {canInstall && (
          <div className="border-b border-[var(--border)] px-5 py-2.5">
            <button
              type="button"
              onClick={onInstallApp}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] shadow-xs transition hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              {t.installApp}
            </button>
          </div>
        )}

        {/* Quick Controls: Language + Organize toggle */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-3">
          <div
            className="flex items-center rounded-xl bg-[var(--surface-subtle)] p-1"
            role="group"
            aria-label={t.languageLabel}
          >
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onSetLanguage(lang.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  language === lang.id
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onToggleEditMode()
              if (!editMode) onClose()
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              editMode
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:border-[var(--accent)]'
            }`}
          >
            {editMode ? (
              <>
                <Check className="h-3.5 w-3.5" />
                {t.doneEditing}
              </>
            ) : (
              <>
                <LayoutGrid className="h-3.5 w-3.5" />
                {t.editBoard}
              </>
            )}
          </button>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-3 gap-1 border-b border-[var(--border)] bg-[var(--surface-subtle)] p-1.5">
          {(
            [
              ['style', t.tabStyle, Palette],
              ['layout', t.tabLayout, LayoutGrid],
              ['widgets', t.tabWidgets, Plus],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {tab === 'style' && (
            <>
              {/* Palettes */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.paletteLabel}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PALETTE_LIST.map((p) => {
                    const active = appearance.palette === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          onUpdateAppearance({
                            palette: p.id,
                            customAccent: null,
                          })
                        }
                        className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border)] hover:bg-[var(--surface-subtle)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {p.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="h-4 w-4 rounded-full border border-black/10"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <span className="mt-1.5 block truncate text-xs font-medium">
                            {p.names[language]}
                          </span>
                        </div>
                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Custom Accent */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.customAccentLabel}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={appearance.customAccent ?? '#7C5CC4'}
                    onChange={(e) =>
                      onUpdateAppearance({ customAccent: e.target.value })
                    }
                    className="h-9 w-12 cursor-pointer rounded-lg border border-[var(--border)] bg-transparent p-0.5"
                  />
                  {appearance.customAccent && (
                    <button
                      type="button"
                      onClick={() => onUpdateAppearance({ customAccent: null })}
                      className="rounded-lg bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                    >
                      {t.resetAccent}
                    </button>
                  )}
                </div>
              </div>

              {/* Card style */}
              <OptionGroup<CardStyle>
                label={t.cardStyleLabel}
                value={appearance.cardStyle}
                options={[
                  ['solid', t.cardSolid],
                  ['glass', t.cardGlass],
                  ['outlined', t.cardOutlined],
                ]}
                onChange={(cardStyle) => onUpdateAppearance({ cardStyle })}
              />

              {/* Background */}
              <OptionGroup<BgStyle>
                label={t.bgStyleLabel}
                value={appearance.bgStyle}
                options={[
                  ['plain', t.bgPlain],
                  ['gradient', t.bgGradient],
                  ['dots', t.bgDots],
                ]}
                onChange={(bgStyle) => onUpdateAppearance({ bgStyle })}
              />

              {/* Radius */}
              <OptionGroup<RadiusStyle>
                label={t.radiusLabel}
                value={appearance.radius}
                options={[
                  ['sharp', t.radiusSharp],
                  ['rounded', t.radiusRounded],
                  ['pill', t.radiusPill],
                ]}
                onChange={(radius) => onUpdateAppearance({ radius })}
              />

              {/* Font */}
              <OptionGroup<FontStyle>
                label={t.fontLabel}
                value={appearance.fontStyle}
                options={[
                  ['modern', t.fontModern],
                  ['editorial', t.fontEditorial],
                ]}
                onChange={(fontStyle) => onUpdateAppearance({ fontStyle })}
              />
            </>
          )}

          {tab === 'layout' && (
            <>
              {/* Presets */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.layoutPresetsLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['balanced', t.presetBalanced],
                      ['focus', t.presetFocus],
                      ['compact', t.presetCompact],
                    ] as const
                  ).map(([preset, label]) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-3 text-xs font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Columns */}
              <OptionGroup<3 | 4>
                label={t.columnsLabel}
                value={appearance.columns}
                options={[
                  [3, '3'],
                  [4, '4'],
                ]}
                onChange={(columns) => onUpdateAppearance({ columns })}
              />

              {/* Density */}
              <OptionGroup<Density>
                label={t.densityLabel}
                value={appearance.density}
                options={[
                  ['compact', t.densityCompact],
                  ['normal', t.densityNormal],
                  ['spacious', t.densitySpacious],
                ]}
                onChange={(density) => onUpdateAppearance({ density })}
              />
            </>
          )}

          {tab === 'widgets' && (
            <>
              <div className="space-y-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.addWidgetsLabel}
                </label>

                {/* Widget Search */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={widgetQuery}
                    onChange={(e) => setWidgetQuery(e.target.value)}
                    placeholder={t.searchWidgetsPlaceholder}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2 pl-8 pr-8 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
                  />
                  {widgetQuery && (
                    <button
                      type="button"
                      onClick={() => setWidgetQuery('')}
                      aria-label={t.close}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-[var(--text-muted)] hover:text-[var(--text)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {filteredWidgets.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                      {t.noWidgetsFound}
                    </p>
                  ) : (
                    filteredWidgets.map(({ type, label, desc, icon: Icon }) => {
                    const existing = widgets.find((w) => w.type === type)
                    return (
                      <div
                        key={type}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 transition ${
                          existing
                            ? 'border-[var(--border)] bg-[var(--surface-subtle)]/50'
                            : 'border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--surface-subtle)]'
                        }`}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold">{label}</div>
                          <div className="text-xs text-[var(--text-muted)]">
                            {desc}
                          </div>
                        </div>
                        {existing ? (
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)]">
                              <Check className="h-3 w-3" />
                              {t.widgetAlreadyAdded}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveWidget(existing.id)}
                              title={t.removeWidget}
                              aria-label={t.removeWidget}
                              className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddWidget(type)}
                            title={t.addWidget}
                            aria-label={t.addWidget}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            {t.add}
                          </button>
                        )}
                      </div>
                    )
                  })
                  )}
                </div>
              </div>

              {/* Backup & Share */}
              <div className="space-y-2.5 border-t border-[var(--border)] pt-5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t.dataLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onExport}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-semibold transition hover:border-[var(--accent)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t.exportConfig}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-semibold transition hover:border-[var(--accent)]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {t.importConfig}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {statusMessage && (
                  <p className="text-xs font-medium text-[var(--accent)]">
                    {statusMessage}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 px-3 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.resetBoard}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}

function OptionGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: Array<[T, string]>
  onChange: (next: T) => void
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </label>
      <div
        className="grid gap-1.5 rounded-xl bg-[var(--surface-subtle)] p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map(([optValue, optLabel]) => (
          <button
            key={String(optValue)}
            type="button"
            onClick={() => onChange(optValue)}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
              value === optValue
                ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {optLabel}
          </button>
        ))}
      </div>
    </div>
  )
}
