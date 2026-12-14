import { useState } from 'react'
import { Eraser } from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface NotesWidgetProps {
  text: string
  t: Translations
  onUpdateText: (next: string) => void
}

export function NotesWidget({ text, t, onUpdateText }: NotesWidgetProps) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="group/notes relative flex h-full flex-col">
      <WidgetSettingsButton
        onClick={() => setModalOpen(true)}
        title={t.notesSettingsTitle}
        className="absolute right-0 top-0 z-10 opacity-0 group-hover/notes:opacity-100 focus:opacity-100"
      />

      <textarea
        value={text}
        onChange={(e) => onUpdateText(e.target.value)}
        placeholder={t.notesPlaceholder}
        className="h-full w-full flex-1 resize-none bg-transparent text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none @sm:text-[15px]"
      />

      <WidgetSettingsModal
        open={modalOpen}
        title={t.notesSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        <button
          type="button"
          disabled={text.length === 0}
          onClick={() => {
            onUpdateText('')
            setModalOpen(false)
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
