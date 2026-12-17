import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Settings, X } from 'lucide-react'

interface WidgetSettingsButtonProps {
  onClick: () => void
  title: string
  className?: string
  darkOverlay?: boolean
}

export function WidgetSettingsButton({
  onClick,
  title,
  className = '',
  darkOverlay = false,
}: WidgetSettingsButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`rounded-xl p-1.5 shadow-xs transition ${
        darkOverlay
          ? 'bg-black/55 text-white backdrop-blur-xs hover:bg-black/75'
          : 'border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
      } ${className}`}
    >
      <Settings className="h-3.5 w-3.5" />
    </button>
  )
}

interface WidgetActionButtonProps {
  onClick: () => void
  title: string
  children: ReactNode
  className?: string
  variant?: 'subtle' | 'accent'
}

export function WidgetActionButton({
  onClick,
  title,
  children,
  className = '',
  variant = 'subtle',
}: WidgetActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`inline-flex items-center justify-center rounded-xl p-1.5 shadow-xs transition ${
        variant === 'accent'
          ? 'bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90'
          : 'border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
      } ${className}`}
    >
      {children}
    </button>
  )
}

interface WidgetSettingsModalProps {
  open: boolean
  title: string
  closeLabel: string
  onClose: () => void
  maxWidthClass?: string
  children: ReactNode
}

export function WidgetSettingsModal({
  open,
  title,
  closeLabel,
  onClose,
  maxWidthClass = 'max-w-sm',
  children,
}: WidgetSettingsModalProps) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 flex max-h-[85vh] w-full ${maxWidthClass} flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-2xl`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h3 className="font-display text-base font-semibold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}
