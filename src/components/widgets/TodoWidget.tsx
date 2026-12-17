import { useState, type FormEvent } from 'react'
import { Check, Maximize2, Plus, Trash2 } from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type { TodoItem } from '../../types'
import {
  WidgetActionButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface TodoWidgetProps {
  todos: TodoItem[]
  colSpan: number
  rowSpan: number
  t: Translations
  onUpdateTodos: (next: TodoItem[]) => void
}

type Filter = 'all' | 'active' | 'done'

export function TodoWidget({
  todos,
  rowSpan,
  t,
  onUpdateTodos,
}: TodoWidgetProps) {
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [modalOpen, setModalOpen] = useState(false)

  const isCompactHeight = rowSpan === 1

  const doneCount = todos.filter((item) => item.done).length
  const totalCount = todos.length
  const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

  const filtered = todos.filter((item) => {
    if (filter === 'active') return !item.done
    if (filter === 'done') return item.done
    return true
  })

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    const next: TodoItem = {
      id: crypto.randomUUID(),
      text: trimmed,
      done: false,
      createdAt: Date.now(),
    }
    onUpdateTodos([next, ...todos])
    setText('')
  }

  const toggleTodo = (id: string) => {
    onUpdateTodos(
      todos.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    )
  }

  const removeTodo = (id: string) => {
    onUpdateTodos(todos.filter((item) => item.id !== id))
  }

  const clearCompleted = () => {
    onUpdateTodos(todos.filter((item) => !item.done))
  }

  const renderTodoList = (compact = false, alwaysShowDelete = false) =>
    filtered.length === 0 ? (
      <div
        className={`flex items-center justify-center text-center text-[var(--text-muted)] ${
          compact ? 'h-full py-2 text-xs' : 'h-full min-h-20 text-sm'
        }`}
      >
        {t.todoEmpty}
      </div>
    ) : (
      filtered.map((item) => (
        <div
          key={item.id}
          className={`group flex items-center rounded-xl transition hover:bg-[var(--surface-subtle)] ${
            compact ? 'gap-2 px-1.5 py-1' : 'gap-2.5 px-2 py-1.5'
          }`}
        >
          <button
            type="button"
            onClick={() => toggleTodo(item.id)}
            className={`flex shrink-0 items-center justify-center rounded-md border transition ${
              compact ? 'h-4 w-4' : 'h-5 w-5'
            } ${
              item.done
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]'
            }`}
          >
            {item.done && (
              <Check
                className={
                  compact ? 'h-3 w-3 stroke-[2.5]' : 'h-3.5 w-3.5 stroke-[2.5]'
                }
              />
            )}
          </button>
          <span
            onClick={() => toggleTodo(item.id)}
            className={`min-w-0 flex-1 cursor-pointer transition ${
              compact ? 'truncate text-xs' : 'break-words text-sm'
            } ${
              item.done
                ? 'text-[var(--text-muted)] line-through opacity-75'
                : 'text-[var(--text)]'
            }`}
          >
            {item.text}
          </span>
          <button
            type="button"
            onClick={() => removeTodo(item.id)}
            className={`rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface)] hover:text-rose-500 ${
              alwaysShowDelete
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100'
            }`}
            aria-label="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))
    )

  return (
    <div className="group/todo relative flex h-full flex-col gap-2">
      {isCompactHeight ? (
        <>
          {/* Compact 1-row header: progress + quick add button */}
          <div className="flex shrink-0 items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
            >
              <span className="truncate text-xs font-semibold text-[var(--text)]">
                {t.widgetTodo}
              </span>
              {totalCount > 0 && (
                <span className="shrink-0 rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                  {doneCount}/{totalCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              title={t.add}
              aria-label={t.add}
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] transition hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto pr-0.5">
            {renderTodoList(true, false)}
          </div>
        </>
      ) : (
        <>
          {/* Add input + subtle expand button */}
          <form onSubmit={handleAdd} className="flex gap-1.5">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.todoPlaceholder}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              aria-label={t.add}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] px-3 py-2 text-sm font-medium text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          {/* Progress & filters */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-0.5 rounded-lg bg-[var(--surface-subtle)] p-0.5 @sm:gap-1">
              {(
                [
                  ['all', t.filterAll],
                  ['active', t.filterActive],
                  ['done', t.filterDone],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-md px-1.5 py-1 text-[11px] font-medium transition @sm:px-2 @sm:text-xs ${
                    filter === key
                      ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="hidden text-[var(--text-muted)] @xs:inline">
                {t.tasksCompleted(doneCount, totalCount)}
              </span>
              <WidgetActionButton
                onClick={() => setModalOpen(true)}
                title={t.expandView}
                className="opacity-0 group-hover/todo:opacity-100 focus:opacity-100"
              >
                <Maximize2 className="h-3 w-3" />
              </WidgetActionButton>
            </div>
          </div>

          {totalCount > 0 && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* List */}
          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {renderTodoList(false, false)}
          </div>

          {doneCount > 0 && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={clearCompleted}
                className="text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--accent)]"
              >
                {t.clearCompleted}
              </button>
            </div>
          )}
        </>
      )}

      {/* Full Tasks Modal (for compact sizes or expanded focus) */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.todoModalTitle}
        closeLabel={t.close}
        maxWidthClass="max-w-md"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleAdd} className="flex gap-1.5">
          <input
            type="text"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.todoPlaceholder}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.add}
          </button>
        </form>

        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-subtle)] p-0.5">
            {(
              [
                ['all', t.filterAll],
                ['active', t.filterActive],
                ['done', t.filterDone],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                  filter === key
                    ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[var(--text-muted)]">
            {t.tasksCompleted(doneCount, totalCount)}
          </span>
        </div>

        {totalCount > 0 && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="max-h-64 space-y-1 overflow-y-auto pr-0.5">
          {renderTodoList(false, true)}
        </div>

        {doneCount > 0 && (
          <div className="flex justify-end border-t border-[var(--border)] pt-3">
            <button
              type="button"
              onClick={clearCompleted}
              className="text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--accent)]"
            >
              {t.clearCompleted}
            </button>
          </div>
        )}
      </WidgetSettingsModal>
    </div>
  )
}
