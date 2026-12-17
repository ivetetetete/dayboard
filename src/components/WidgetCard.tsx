import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, GripVertical, Minus, Plus, Trash2 } from 'lucide-react'
import type { Translations } from '../i18n/translations'
import type { CardStyle, RadiusStyle, WidgetInstance } from '../types'

interface WidgetCardProps {
  widget: WidgetInstance
  index: number
  total: number
  maxCols: number
  editMode: boolean
  isDragging: boolean
  isDragOver: boolean
  cardStyle: CardStyle
  radius: RadiusStyle
  t: Translations
  children: ReactNode
  onResize: (colSpan: number, rowSpan: number) => void
  onRemove: () => void
  onMove: (offset: -1 | 1) => void
  onDragStart: () => void
  onDragOver: (e: React.DragEvent) => void
  onDrop: () => void
  onDragEnd: () => void
}

const RADIUS_CLASSES: Record<RadiusStyle, string> = {
  sharp: 'rounded-xl',
  rounded: 'rounded-2xl',
  pill: 'rounded-3xl',
}

const ROW_UNIT_PX = 140
const MAX_ROWS = 4

export function WidgetCard({
  widget,
  index,
  total,
  maxCols,
  editMode,
  isDragging,
  isDragOver,
  cardStyle,
  radius,
  t,
  children,
  onResize,
  onRemove,
  onMove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: WidgetCardProps) {
  const cardRef = useRef<HTMLElement>(null)
  const [resizing, setResizing] = useState(false)
  const [dragHandleArmed, setDragHandleArmed] = useState(false)
  const [previewSpan, setPreviewSpan] = useState<{
    col: number
    row: number
  } | null>(null)

  const effectiveCol = Math.min(previewSpan?.col ?? widget.colSpan, maxCols)
  const effectiveRow = previewSpan?.row ?? widget.rowSpan

  const surfaceClass =
    cardStyle === 'glass'
      ? 'bg-[var(--surface-glass)] backdrop-blur-md border border-[var(--border)] shadow-sm'
      : cardStyle === 'outlined'
        ? 'bg-transparent border-2 border-[var(--border)]'
        : 'bg-[var(--surface)] border border-[var(--border)] shadow-sm'

  const handleResizePointerDown = (e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const cardEl = cardRef.current
    if (!cardEl) return

    const rect = cardEl.getBoundingClientRect()
    const startX = e.clientX
    const startY = e.clientY
    const startCol = Math.min(widget.colSpan, maxCols)
    const startRow = widget.rowSpan

    const colUnit = Math.max(120, rect.width / Math.max(1, startCol))
    const rowUnit = Math.max(100, rect.height / Math.max(1, startRow))

    setResizing(true)
    setPreviewSpan({ col: startCol, row: startRow })

    let latestCol = startCol
    let latestRow = startRow

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY

      const nextCol = Math.max(
        1,
        Math.min(maxCols, Math.round(startCol + dx / colUnit)),
      )
      const nextRow = Math.max(
        1,
        Math.min(MAX_ROWS, Math.round(startRow + dy / rowUnit)),
      )

      if (nextCol !== latestCol || nextRow !== latestRow) {
        latestCol = nextCol
        latestRow = nextRow
        setPreviewSpan({ col: nextCol, row: nextRow })
      }
    }

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
      setResizing(false)
      setPreviewSpan(null)
      if (latestCol !== widget.colSpan || latestRow !== widget.rowSpan) {
        onResize(latestCol, latestRow)
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
  }

  const cardStyleVars = {
    '--widget-col-span': effectiveCol,
    '--widget-row-span': effectiveRow,
    minHeight: `${effectiveRow * ROW_UNIT_PX}px`,
  } as CSSProperties

  return (
    <section
      ref={cardRef}
      style={cardStyleVars}
      draggable={(editMode || dragHandleArmed) && !resizing}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={() => {
        setDragHandleArmed(false)
        onDragEnd()
      }}
      className={`widget-grid-item group/card relative flex flex-col overflow-hidden p-4 sm:p-5 transition-all duration-150 ${RADIUS_CLASSES[radius]} ${surfaceClass} ${
        editMode && !resizing
          ? 'cursor-grab ring-1 ring-dashed ring-[var(--accent)]/50 active:cursor-grabbing'
          : ''
      } ${isDragging ? 'scale-[0.98] opacity-50' : ''} ${
        isDragOver || resizing ? 'ring-2 ring-[var(--accent)] shadow-lg' : ''
      }`}
    >
      {/* Top-left hover drag handle (always available without entering Organize mode) */}
      {!editMode && (
        <div
          onMouseEnter={() => setDragHandleArmed(true)}
          onMouseLeave={() => {
            if (!isDragging) setDragHandleArmed(false)
          }}
          onPointerDown={() => setDragHandleArmed(true)}
          title={t.dragHandleHint}
          aria-label={t.dragHandleHint}
          className="absolute left-2 top-2 z-20 flex h-6 w-6 cursor-grab items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)] opacity-0 shadow-xs transition hover:border-[var(--accent)] hover:text-[var(--accent)] active:cursor-grabbing group-hover/card:opacity-100"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </div>
      )}
      {/* Live size badge while dragging resize handle */}
      {resizing && (
        <div className="pointer-events-none absolute right-3 top-3 z-20 rounded-lg bg-[var(--accent)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-fg)] shadow-sm">
          {effectiveCol} × {effectiveRow}
        </div>
      )}

      {/* Edit-mode toolbar (only visible in Organize mode — no title in normal view) */}
      {editMode && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[11px]">
          <div className="flex items-center gap-1">
            <GripVertical className="h-3.5 w-3.5 text-[var(--accent)]" />
            <button
              type="button"
              onClick={() => onMove(-1)}
              disabled={index === 0}
              className="rounded-md p-0.5 text-[var(--text-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--text)] disabled:opacity-30"
              aria-label="Move up"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMove(1)}
              disabled={index === total - 1}
              className="rounded-md p-0.5 text-[var(--text-muted)] transition hover:bg-[var(--surface)] hover:text-[var(--text)] disabled:opacity-30"
              aria-label="Move down"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="text-[var(--text-muted)]">{t.widthLabel}</span>
              <button
                type="button"
                disabled={effectiveCol <= 1}
                onClick={() =>
                  onResize(Math.max(1, effectiveCol - 1), effectiveRow)
                }
                className="rounded-md bg-[var(--surface)] p-0.5 text-[var(--text)] transition hover:text-[var(--accent)] disabled:opacity-35"
                aria-label="Decrease width"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-3 text-center font-bold text-[var(--text)]">
                {effectiveCol}
              </span>
              <button
                type="button"
                disabled={effectiveCol >= maxCols}
                onClick={() =>
                  onResize(Math.min(maxCols, effectiveCol + 1), effectiveRow)
                }
                className="rounded-md bg-[var(--surface)] p-0.5 text-[var(--text)] transition hover:text-[var(--accent)] disabled:opacity-35"
                aria-label="Increase width"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <span className="text-[var(--text-muted)]">{t.heightLabel}</span>
              <button
                type="button"
                disabled={effectiveRow <= 1}
                onClick={() =>
                  onResize(effectiveCol, Math.max(1, effectiveRow - 1))
                }
                className="rounded-md bg-[var(--surface)] p-0.5 text-[var(--text)] transition hover:text-[var(--accent)] disabled:opacity-35"
                aria-label="Decrease height"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-3 text-center font-bold text-[var(--text)]">
                {effectiveRow}
              </span>
              <button
                type="button"
                disabled={effectiveRow >= MAX_ROWS}
                onClick={() =>
                  onResize(effectiveCol, Math.min(MAX_ROWS, effectiveRow + 1))
                }
                className="rounded-md bg-[var(--surface)] p-0.5 text-[var(--text)] transition hover:text-[var(--accent)] disabled:opacity-35"
                aria-label="Increase height"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={onRemove}
              title={t.removeWidget}
              aria-label={t.removeWidget}
              className="rounded-md p-0.5 text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Widget Content (container query host for responsive sizing) */}
      <div
        className={`@container min-h-0 flex-1 ${
          widget.type === 'spotify' ? 'overflow-hidden' : 'overflow-y-auto'
        }`}
      >
        {children}
      </div>

      {/* Bottom-right interactive resize handle */}
      <button
        type="button"
        onPointerDown={handleResizePointerDown}
        title={t.resizeHandleHint}
        aria-label={t.resizeHandleHint}
        className={`absolute bottom-1.5 right-1.5 z-10 flex h-6 w-6 touch-none items-end justify-end rounded-md p-1 text-[var(--text-muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] ${
          editMode || resizing
            ? 'opacity-100 text-[var(--accent)]'
            : 'opacity-0 group-hover/card:opacity-80'
        }`}
        style={{ cursor: 'nwse-resize' }}
      >
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M9 1L1 9M9 5L5 9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </section>
  )
}
