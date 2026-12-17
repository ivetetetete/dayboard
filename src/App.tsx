import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Check, Menu, Plus } from 'lucide-react'
import { CustomizeDrawer } from './components/CustomizeDrawer'
import { WidgetCard } from './components/WidgetCard'
import { BookmarksWidget } from './components/widgets/BookmarksWidget'
import { CalendarWidget } from './components/widgets/CalendarWidget'
import { ClockWidget } from './components/widgets/ClockWidget'
import { CountdownWidget } from './components/widgets/CountdownWidget'
import { HabitsWidget } from './components/widgets/HabitsWidget'
import { MoodWidget } from './components/widgets/MoodWidget'
import { NotesWidget } from './components/widgets/NotesWidget'
import { PetWidget } from './components/widgets/PetWidget'
import { PhotoWidget } from './components/widgets/PhotoWidget'
import { PomodoroWidget } from './components/widgets/PomodoroWidget'
import { QuoteWidget } from './components/widgets/QuoteWidget'
import { SearchWidget, type BoardTodoRef } from './components/widgets/SearchWidget'
import { SpotifyWidget } from './components/widgets/SpotifyWidget'
import { TodoWidget } from './components/widgets/TodoWidget'
import { WeatherWidget } from './components/widgets/WeatherWidget'
import { translations } from './i18n/translations'
import { useBoardState } from './store/useBoardState'
import { hexToRgba, PALETTES } from './themes/palettes'
import type { WidgetInstance } from './types'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function App() {
  const {
    state,
    setLanguage,
    setBoardName,
    updateAppearance,
    updateWidget,
    addWidget,
    removeWidget,
    reorderWidgets,
    moveWidgetByOffset,
    applyLayoutPreset,
    resetBoard,
    importState,
  } = useBoardState()

  const [editMode, setEditMode] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => setInstallPrompt(null)
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const handleInstallApp = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null)
    }
  }

  const t = translations[state.language]
  const palette = PALETTES[state.appearance.palette] ?? PALETTES.linen
  const activeAccent = state.appearance.customAccent ?? palette.vars.accent
  const activeAccentSoft = state.appearance.customAccent
    ? hexToRgba(state.appearance.customAccent, palette.isDark ? 0.2 : 0.14)
    : palette.vars.accentSoft

  const themeVars = useMemo(
    () => ({
      '--bg': palette.vars.bg,
      '--bg-accent': palette.vars.bgAccent,
      '--bg-accent-2': palette.vars.bgAccent2,
      '--surface': palette.vars.surface,
      '--surface-glass': palette.vars.surfaceGlass,
      '--surface-subtle': palette.vars.surfaceSubtle,
      '--border': palette.vars.border,
      '--text': palette.vars.text,
      '--text-muted': palette.vars.textMuted,
      '--accent': activeAccent,
      '--accent-fg': palette.vars.accentFg,
      '--accent-soft': activeAccentSoft,
      '--dot-color': palette.vars.dotColor,
    }),
    [palette, activeAccent, activeAccentSoft],
  )

  // Apply CSS variables to :root so modals rendered via portals inherit the active theme
  useEffect(() => {
    const root = document.documentElement
    for (const [key, val] of Object.entries(themeVars)) {
      root.style.setProperty(key, val)
    }
    root.classList.toggle(
      'font-editorial',
      state.appearance.fontStyle === 'editorial',
    )
    document.title = state.boardName || 'Dayboard'
    const themeMeta = document.querySelector('meta[name="theme-color"]')
    if (themeMeta) {
      themeMeta.setAttribute('content', palette.vars.bg)
    }
  }, [themeVars, state.appearance.fontStyle, state.boardName, palette.vars.bg])

  const bgClass =
    state.appearance.bgStyle === 'plain'
      ? 'bg-pattern-plain'
      : state.appearance.bgStyle === 'dots'
        ? 'bg-pattern-dots'
        : 'bg-pattern-gradient'

  const gapClass =
    state.appearance.density === 'compact'
      ? 'gap-3'
      : state.appearance.density === 'spacious'
        ? 'gap-6'
        : 'gap-4 sm:gap-5'

  const colsClass =
    state.appearance.columns === 3
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${state.boardName.toLowerCase().replace(/\s+/g, '-') || 'dayboard'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const allBoardBookmarks = useMemo(
    () => state.widgets.flatMap((w) => (w.type === 'bookmarks' ? (w.bookmarks ?? []) : [])),
    [state.widgets],
  )

  const allBoardTodos = useMemo<BoardTodoRef[]>(
    () =>
      state.widgets.flatMap((w) =>
        w.type === 'todo'
          ? (w.todos ?? []).map((item) => ({ widgetId: w.id, item }))
          : [],
      ),
    [state.widgets],
  )

  const handleToggleBoardTodo = (widgetId: string, todoId: string) => {
    updateWidget(widgetId, (w) => ({
      ...w,
      todos: (w.todos ?? []).map((item) =>
        item.id === todoId ? { ...item, done: !item.done } : item,
      ),
    }))
  }

  const renderWidgetContent = (widget: WidgetInstance) => {
    switch (widget.type) {
      case 'clock':
        return (
          <ClockWidget
            config={
              widget.clockConfig ?? {
                use24h: true,
                showSeconds: false,
                greetingName: '',
              }
            }
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            language={state.language}
            t={t}
            onUpdateConfig={(clockConfig) =>
              updateWidget(widget.id, (w) => ({ ...w, clockConfig }))
            }
          />
        )
      case 'todo':
        return (
          <TodoWidget
            todos={widget.todos ?? []}
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            t={t}
            onUpdateTodos={(todos) =>
              updateWidget(widget.id, (w) => ({ ...w, todos }))
            }
          />
        )
      case 'calendar':
        return (
          <CalendarWidget
            events={widget.events ?? []}
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            language={state.language}
            t={t}
            onUpdateEvents={(events) =>
              updateWidget(widget.id, (w) => ({ ...w, events }))
            }
          />
        )
      case 'weather':
        return (
          <WeatherWidget
            config={
              widget.weatherConfig ?? {
                city: 'Barcelona',
                country: 'ES',
                lat: 41.3874,
                lon: 2.1686,
                unit: 'c',
              }
            }
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            language={state.language}
            t={t}
            onUpdateConfig={(weatherConfig) =>
              updateWidget(widget.id, (w) => ({ ...w, weatherConfig }))
            }
          />
        )
      case 'notes':
        return (
          <NotesWidget
            text={widget.noteText ?? ''}
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            t={t}
            onUpdateText={(noteText) =>
              updateWidget(widget.id, (w) => ({ ...w, noteText }))
            }
          />
        )
      case 'pomodoro':
        return (
          <PomodoroWidget
            config={
              widget.pomodoroConfig ?? {
                focusMinutes: 25,
                shortBreakMinutes: 5,
                longBreakMinutes: 15,
                soundEnabled: true,
              }
            }
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            t={t}
            onUpdateConfig={(pomodoroConfig) =>
              updateWidget(widget.id, (w) => ({ ...w, pomodoroConfig }))
            }
          />
        )
      case 'bookmarks':
        return (
          <BookmarksWidget
            bookmarks={widget.bookmarks ?? []}
            t={t}
            onUpdateBookmarks={(bookmarks) =>
              updateWidget(widget.id, (w) => ({ ...w, bookmarks }))
            }
          />
        )
      case 'habits':
        return (
          <HabitsWidget
            habits={widget.habits ?? []}
            language={state.language}
            t={t}
            onUpdateHabits={(habits) =>
              updateWidget(widget.id, (w) => ({ ...w, habits }))
            }
          />
        )
      case 'countdown':
        return (
          <CountdownWidget
            countdowns={widget.countdowns ?? []}
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            language={state.language}
            t={t}
            onUpdateCountdowns={(countdowns) =>
              updateWidget(widget.id, (w) => ({ ...w, countdowns }))
            }
          />
        )
      case 'photo':
        return (
          <PhotoWidget
            photos={widget.photos ?? []}
            t={t}
            onUpdatePhotos={(photos) =>
              updateWidget(widget.id, (w) => ({ ...w, photos }))
            }
          />
        )
      case 'quote':
        return (
          <QuoteWidget
            config={
              widget.quoteConfig ?? {
                customQuote: '',
                useCustom: false,
              }
            }
            language={state.language}
            t={t}
            onUpdateConfig={(quoteConfig) =>
              updateWidget(widget.id, (w) => ({ ...w, quoteConfig }))
            }
          />
        )
      case 'spotify':
        return (
          <SpotifyWidget
            config={
              widget.spotifyConfig ?? {
                clientId: import.meta.env.VITE_SPOTIFY_CLIENT_ID ?? '',
              }
            }
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            t={t}
            onUpdateConfig={(spotifyConfig) =>
              updateWidget(widget.id, (w) => ({ ...w, spotifyConfig }))
            }
          />
        )
      case 'search':
        return (
          <SearchWidget
            config={
              widget.searchConfig ?? {
                engine: 'google',
                openInNewTab: true,
                searchBoard: true,
              }
            }
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            language={state.language}
            bookmarks={allBoardBookmarks}
            todos={allBoardTodos}
            t={t}
            onUpdateConfig={(searchConfig) =>
              updateWidget(widget.id, (w) => ({ ...w, searchConfig }))
            }
            onToggleTodo={handleToggleBoardTodo}
          />
        )
      case 'mood':
        return (
          <MoodWidget
            entries={widget.moodEntries ?? []}
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            language={state.language}
            t={t}
            onUpdateEntries={(moodEntries) =>
              updateWidget(widget.id, (w) => ({ ...w, moodEntries }))
            }
          />
        )
      case 'pet':
        return (
          <PetWidget
            petState={
              widget.petState ?? {
                pet: 'lana',
                hunger: 85,
                happiness: 90,
                energy: 85,
                xp: 0,
                sleeping: false,
                lastUpdatedAt: Date.now(),
              }
            }
            colSpan={widget.colSpan}
            rowSpan={widget.rowSpan}
            language={state.language}
            t={t}
            onUpdatePet={(petState) =>
              updateWidget(widget.id, (w) => ({ ...w, petState }))
            }
          />
        )
    }
  }

  return (
    <div
      style={themeVars as CSSProperties}
      className={`min-h-screen text-[var(--text)] transition-colors duration-300 ${bgClass} ${
        state.appearance.fontStyle === 'editorial' ? 'font-editorial' : ''
      }`}
    >
      {/* Subtle floating menu button (top-left, no navbar header) */}
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        aria-label={t.openMenu}
        title={t.openMenu}
        className="fixed left-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-glass)] text-[var(--text)] shadow-sm backdrop-blur-md transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Main full-bleed canvas */}
      <div className="flex min-h-screen w-full flex-col px-4 pb-8 pt-16 sm:px-6 lg:py-6 lg:pr-6 lg:pl-18">
        {/* Widgets Grid */}
        {state.widgets.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)]/50 p-10 text-center">
            <h2 className="font-display text-lg font-semibold">
              {t.emptyBoardTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {t.emptyBoardSubtitle}
            </p>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-fg)]"
            >
              <Plus className="h-4 w-4" />
              {t.addWidget}
            </button>
          </div>
        ) : (
          <main
            className={`grid grid-flow-dense auto-rows-[140px] ${colsClass} ${gapClass}`}
          >
            {state.widgets.map((widget, index) => (
              <WidgetCard
                key={widget.id}
                widget={widget}
                index={index}
                total={state.widgets.length}
                maxCols={state.appearance.columns}
                editMode={editMode}
                isDragging={draggingId === widget.id}
                isDragOver={dragOverId === widget.id && draggingId !== widget.id}
                cardStyle={state.appearance.cardStyle}
                radius={state.appearance.radius}
                t={t}
                onResize={(colSpan, rowSpan) =>
                  updateWidget(widget.id, (w) => ({ ...w, colSpan, rowSpan }))
                }
                onRemove={() => removeWidget(widget.id)}
                onMove={(offset) => moveWidgetByOffset(widget.id, offset)}
                onDragStart={() => setDraggingId(widget.id)}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragOverId !== widget.id) setDragOverId(widget.id)
                }}
                onDrop={() => {
                  if (draggingId) reorderWidgets(draggingId, widget.id)
                  setDraggingId(null)
                  setDragOverId(null)
                }}
                onDragEnd={() => {
                  setDraggingId(null)
                  setDragOverId(null)
                }}
              >
                {renderWidgetContent(widget)}
              </WidgetCard>
            ))}
          </main>
        )}
      </div>

      {/* Floating bottom bar when Organize mode is active */}
      {editMode && (
        <div className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 shadow-xl">
          <span className="hidden pl-1 text-xs font-medium text-[var(--text-muted)] sm:inline">
            {t.dragHint}
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition hover:text-[var(--accent)]"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.addWidget}
          </button>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
          >
            <Check className="h-3.5 w-3.5" />
            {t.doneEditing}
          </button>
        </div>
      )}

      {/* Unified Left Sidebar Menu */}
      <CustomizeDrawer
        open={menuOpen}
        boardName={state.boardName}
        language={state.language}
        editMode={editMode}
        appearance={state.appearance}
        widgets={state.widgets}
        t={t}
        onClose={() => setMenuOpen(false)}
        onSetBoardName={setBoardName}
        onSetLanguage={setLanguage}
        onToggleEditMode={() => setEditMode((e) => !e)}
        onUpdateAppearance={updateAppearance}
        onApplyPreset={applyLayoutPreset}
        onAddWidget={addWidget}
        onRemoveWidget={removeWidget}
        canInstall={Boolean(installPrompt)}
        onInstallApp={handleInstallApp}
        onExport={handleExport}
        onImport={importState}
        onReset={resetBoard}
      />
    </div>
  )
}
export default App
