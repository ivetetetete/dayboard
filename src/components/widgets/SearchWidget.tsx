import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowUpRight,
  Bookmark,
  Check,
  CheckSquare,
  Globe,
  Maximize2,
  Search,
  Square,
  X,
} from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type {
  BookmarkItem,
  Language,
  SearchConfig,
  SearchEngineId,
  TodoItem,
} from '../../types'
import {
  WidgetActionButton,
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

export interface BoardTodoRef {
  widgetId: string
  item: TodoItem
}

interface SearchWidgetProps {
  config: SearchConfig
  colSpan: number
  rowSpan: number
  language: Language
  bookmarks: BookmarkItem[]
  todos: BoardTodoRef[]
  t: Translations
  onUpdateConfig: (next: SearchConfig) => void
  onToggleTodo: (widgetId: string, todoId: string) => void
}

interface EngineDef {
  id: SearchEngineId
  label: string
  short: string
  buildUrl: (query: string, lang: Language) => string
}

const ENGINES: EngineDef[] = [
  {
    id: 'google',
    label: 'Google',
    short: 'Google',
    buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'duckduckgo',
    label: 'DuckDuckGo',
    short: 'DDG',
    buildUrl: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  },
  {
    id: 'youtube',
    label: 'YouTube',
    short: 'YouTube',
    buildUrl: (q) =>
      `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  },
  {
    id: 'wikipedia',
    label: 'Wikipedia',
    short: 'Wiki',
    buildUrl: (q, lang) =>
      `https://${lang}.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`,
  },
  {
    id: 'github',
    label: 'GitHub',
    short: 'GitHub',
    buildUrl: (q) => `https://github.com/search?q=${encodeURIComponent(q)}`,
  },
]

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function parseDirectUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed || /\s/.test(trimmed)) return null
  if (/^https?:\/\/\S+\.\S+/i.test(trimmed)) return trimmed
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(trimmed)) {
    return `https://${trimmed}`
  }
  return null
}

export function SearchWidget({
  config,
  rowSpan,
  language,
  bookmarks,
  todos,
  t,
  onUpdateConfig,
  onToggleTodo,
}: SearchWidgetProps) {
  const isCompactHeight = rowSpan === 1
  const [query, setQuery] = useState('')
  const [activeEngine, setActiveEngine] = useState<SearchEngineId>(
    config.engine,
  )
  const [modalOpen, setModalOpen] = useState(false)
  const [expandModalOpen, setExpandModalOpen] = useState(false)

  const engine =
    ENGINES.find((e) => e.id === activeEngine) ??
    ENGINES.find((e) => e.id === config.engine) ??
    ENGINES[0]

  const trimmedQuery = query.trim()
  const directUrl = useMemo(() => parseDirectUrl(trimmedQuery), [trimmedQuery])

  const normalizedQuery = useMemo(
    () => normalizeText(trimmedQuery),
    [trimmedQuery],
  )

  const matchedBookmarks = useMemo(() => {
    if (!config.searchBoard || !normalizedQuery) return []
    return bookmarks
      .filter(
        (b) =>
          normalizeText(b.title).includes(normalizedQuery) ||
          normalizeText(b.url).includes(normalizedQuery),
      )
      .slice(0, 4)
  }, [bookmarks, config.searchBoard, normalizedQuery])

  const matchedTodos = useMemo(() => {
    if (!config.searchBoard || !normalizedQuery) return []
    return todos
      .filter((entry) =>
        normalizeText(entry.item.text).includes(normalizedQuery),
      )
      .slice(0, 4)
  }, [todos, config.searchBoard, normalizedQuery])

  const hasBoardMatches =
    matchedBookmarks.length > 0 || matchedTodos.length > 0

  const openUrl = (url: string) => {
    if (config.openInNewTab) {
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = url
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!trimmedQuery) return
    const target = directUrl ?? engine.buildUrl(trimmedQuery, language)
    openUrl(target)
    setQuery('')
  }

  return (
    <div className="group/search relative flex h-full flex-col justify-center gap-2">
      <div
        className={`absolute right-0 top-0 z-10 flex items-center gap-1 transition ${
          isCompactHeight
            ? 'opacity-70 hover:opacity-100'
            : 'opacity-0 group-hover/search:opacity-100 focus-within:opacity-100'
        }`}
      >
        <WidgetActionButton
          onClick={() => setExpandModalOpen(true)}
          title={t.expandView}
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </WidgetActionButton>
        <WidgetSettingsButton
          onClick={() => setModalOpen(true)}
          title={t.searchSettingsTitle}
        />
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-1.5">
        <div className="relative flex min-w-0 flex-1 items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder(engine.label)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-8 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)] @sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.close}
              className="absolute right-2 rounded-md p-1 text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={!trimmedQuery}
          title={
            directUrl ? t.searchOpenUrl : t.searchOnEngine(engine.label)
          }
          aria-label={
            directUrl ? t.searchOpenUrl : t.searchOnEngine(engine.label)
          }
          className="inline-flex h-[38px] shrink-0 items-center justify-center gap-1 rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40 @sm:h-[42px]"
        >
          {directUrl ? (
            <Globe className="h-4 w-4" />
          ) : (
            <ArrowUpRight className="h-4 w-4" />
          )}
        </button>
      </form>

      {/* Live Board Results (Bookmarks & Tasks) */}
      {hasBoardMatches ? (
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
          {matchedBookmarks.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <Bookmark className="h-3 w-3" />
                {t.searchBoardBookmarks}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchedBookmarks.map((b) => (
                  <a
                    key={b.id}
                    href={b.url}
                    target={config.openInNewTab ? '_blank' : undefined}
                    rel={config.openInNewTab ? 'noopener noreferrer' : undefined}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span className="truncate">{b.title}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {matchedTodos.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <CheckSquare className="h-3 w-3" />
                {t.searchBoardTodos}
              </div>
              <div className="space-y-1">
                {matchedTodos.map(({ widgetId, item }) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleTodo(widgetId, item.id)}
                    className="flex w-full items-center gap-2 rounded-lg bg-[var(--surface-subtle)]/70 px-2.5 py-1.5 text-left text-xs transition hover:bg-[var(--surface-subtle)]"
                  >
                    {item.done ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    ) : (
                      <Square className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    )}
                    <span
                      className={`truncate ${
                        item.done
                          ? 'text-[var(--text-muted)] line-through'
                          : 'text-[var(--text)]'
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Engine Switcher Pills */
        <div className="flex flex-wrap items-center gap-1">
          {ENGINES.map((eng) => {
            const isSelected = eng.id === engine.id
            return (
              <button
                key={eng.id}
                type="button"
                onClick={() => setActiveEngine(eng.id)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                  isSelected
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]'
                }`}
              >
                {eng.short}
              </button>
            )
          })}
        </div>
      )}

      {/* Expanded Quick Search Modal (for viewing full board matches comfortably in 1x1) */}
      <WidgetSettingsModal
        open={expandModalOpen}
        title={t.searchModalTitle}
        closeLabel={t.close}
        maxWidthClass="max-w-md"
        onClose={() => setExpandModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="relative flex items-center gap-1.5">
          <div className="relative flex min-w-0 flex-1 items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder(engine.label)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-8 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.close}
                className="absolute right-2 rounded-md p-1 text-[var(--text-muted)] transition hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={!trimmedQuery}
            title={
              directUrl ? t.searchOpenUrl : t.searchOnEngine(engine.label)
            }
            aria-label={
              directUrl ? t.searchOpenUrl : t.searchOnEngine(engine.label)
            }
            className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
          >
            {directUrl ? (
              <Globe className="h-4 w-4" />
            ) : (
              <ArrowUpRight className="h-4 w-4" />
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1">
          {ENGINES.map((eng) => {
            const isSelected = eng.id === engine.id
            return (
              <button
                key={eng.id}
                type="button"
                onClick={() => setActiveEngine(eng.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]'
                }`}
              >
                {eng.label}
              </button>
            )
          })}
        </div>

        {hasBoardMatches && (
          <div className="max-h-64 space-y-3 overflow-y-auto border-t border-[var(--border)] pt-3 pr-0.5">
            {matchedBookmarks.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <Bookmark className="h-3 w-3" />
                  {t.searchBoardBookmarks}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchedBookmarks.map((b) => (
                    <a
                      key={b.id}
                      href={b.url}
                      target={config.openInNewTab ? '_blank' : undefined}
                      rel={config.openInNewTab ? 'noopener noreferrer' : undefined}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span className="truncate">{b.title}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 opacity-60" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {matchedTodos.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <CheckSquare className="h-3 w-3" />
                  {t.searchBoardTodos}
                </div>
                <div className="space-y-1">
                  {matchedTodos.map(({ widgetId, item }) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleTodo(widgetId, item.id)}
                      className="flex w-full items-center gap-2 rounded-lg bg-[var(--surface-subtle)]/70 px-2.5 py-2 text-left text-xs transition hover:bg-[var(--surface-subtle)]"
                    >
                      {item.done ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      ) : (
                        <Square className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                      )}
                      <span
                        className={`truncate ${
                          item.done
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-[var(--text)]'
                        }`}
                      >
                        {item.text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </WidgetSettingsModal>

      {/* Search Settings Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.searchSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.searchEngineLabel}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {ENGINES.map((eng) => {
              const active = config.engine === eng.id
              return (
                <button
                  key={eng.id}
                  type="button"
                  onClick={() => {
                    onUpdateConfig({ ...config, engine: eng.id })
                    setActiveEngine(eng.id)
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span>{eng.label}</span>
                  {active && <Check className="h-3.5 w-3.5" />}
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-2 border-t border-[var(--border)] pt-4">
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--text)]">
            <span>{t.searchOpenNewTabLabel}</span>
            <input
              type="checkbox"
              checked={config.openInNewTab}
              onChange={(e) =>
                onUpdateConfig({ ...config, openInNewTab: e.target.checked })
              }
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--text)]">
            <span>{t.searchBoardContentLabel}</span>
            <input
              type="checkbox"
              checked={config.searchBoard}
              onChange={(e) =>
                onUpdateConfig({ ...config, searchBoard: e.target.checked })
              }
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
        </div>
      </WidgetSettingsModal>
    </div>
  )
}
