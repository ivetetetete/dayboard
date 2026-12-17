import { useState } from 'react'
import { Eraser, Maximize2 } from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import {
  WidgetActionButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface NotesWidgetProps {
  text: string
  colSpan: number
  rowSpan: number
  t: Translations
  onUpdateText: (next: string) => void
}

export function NotesWidget({
  text,
  rowSpan,
  t,
  onUpdateText,
}: NotesWidgetProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const isCompact = rowSpan === 1

  return (
    <div className="group/notes relative flex h-full flex-col">
      <WidgetActionButton
        onClick={() => setModalOpen(true)}
        title={t.expandView}
        className={`absolute right-0 top-0 z-10 ${
          isCompact
            ? 'opacity-70 hover:opacity-100'
            : 'opacity-0 group-hover/notes:opacity-100 focus:opacity-100'
        }`}
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </WidgetActionButton>

      <textarea
        value={text}
        onChange={(e) => onUpdateText(e.target.value)}
        placeholder={t.notesPlaceholder}
        className="h-full w-full flex-1 resize-none bg-transparent pr-7 text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none @sm:text-[15px]"
      />

      {/* Expanded Notes Editor Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.notesEditorTitle}
        closeLabel={t.close}
        maxWidthClass="max-w-lg"
        onClose={() => setModalOpen(false)}
      >
        <textarea
          autoFocus
          rows={10}
          value={text}
          onChange={(e) => onUpdateText(e.target.value)}
          placeholder={t.notesPlaceholder}
          className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
        />

        <button
          type="button"
          disabled={text.length === 0}
          onClick={() => {
            onUpdateText('')
          }}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 px-3 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 disabled:opacity-40"
        >
          <Eraser className="h-3.5 w-3.5" />
          {t.clearNotes}
        </button>
      </WidgetSettingsModal>
    </div>
  )
}
