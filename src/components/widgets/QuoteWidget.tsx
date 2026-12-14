import { useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type { Language, QuoteConfig } from '../../types'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface QuoteWidgetProps {
  config: QuoteConfig
  language: Language
  t: Translations
  onUpdateConfig: (next: QuoteConfig) => void
}

const DAILY_QUOTES: Record<Language, string[]> = {
  es: [
    'Paso a paso también se llega lejos.',
    'Haz hoy algo que tu yo de mañana agradezca.',
    'Menos prisa, más intención.',
    'La constancia suave vence a la perfección.',
    'Respira hondo: lo estás haciendo mejor de lo que crees.',
    'Pequeños avances diarios construyen grandes cambios.',
    'Protege tu calma y tu energía.',
    'Empieza por lo sencillo y el impulso vendrá solo.',
  ],
  ca: [
    'Pas a pas també s’arriba lluny.',
    'Fes avui alguna cosa que el teu jo de demà agraeixi.',
    'Menys pressa, més intenció.',
    'La constància suau guanya a la perfecció.',
    'Respira fondo: ho estàs fent millor del que creus.',
    'Petits avenços diaris construeixen grans canvis.',
    'Protegeix la teva calma i la teva energia.',
    'Comença pel més senzill i l’impuls vindrà sol.',
  ],
  en: [
    'Step by step still takes you far.',
    'Do something today your future self will thank you for.',
    'Less rush, more intention.',
    'Gentle consistency beats perfection.',
    'Take a breath: you are doing better than you think.',
    'Small daily progress builds big changes.',
    'Protect your peace and your energy.',
    'Start small and momentum will follow.',
  ],
}

export function QuoteWidget({
  config,
  language,
  t,
  onUpdateConfig,
}: QuoteWidgetProps) {
  const daySeed = useMemo(() => {
    const now = new Date()
    return now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate()
  }, [])

  const [offset, setOffset] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)

  const list = DAILY_QUOTES[language]
  const dailyText = list[(daySeed + offset) % list.length]
  const showingCustom = config.useCustom && config.customQuote.trim().length > 0

  return (
    <div className="group/quote relative flex h-full flex-col items-center justify-center px-2 text-center">
      <WidgetSettingsButton
        onClick={() => setModalOpen(true)}
        title={t.quoteSettingsTitle}
        className="absolute right-0 top-0 z-10 opacity-0 group-hover/quote:opacity-100 focus:opacity-100"
      />

      <blockquote className="max-w-lg font-display text-base font-medium italic leading-snug text-[var(--text)] @sm:text-lg @md:text-xl">
        “{showingCustom ? config.customQuote : dailyText}”
      </blockquote>

      <WidgetSettingsModal
        open={modalOpen}
        title={t.quoteSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => onUpdateConfig({ ...config, useCustom: false })}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              !config.useCustom
                ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {t.useDailyQuote}
          </button>
          <button
            type="button"
            onClick={() => onUpdateConfig({ ...config, useCustom: true })}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              config.useCustom
                ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {t.writeOwnQuote}
          </button>
        </div>

        {!config.useCustom ? (
          <button
            type="button"
            onClick={() => setOffset((o) => o + 1)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:text-[var(--accent)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.nextQuote}
          </button>
        ) : (
          <textarea
            rows={3}
            value={config.customQuote}
            onChange={(e) =>
              onUpdateConfig({
                customQuote: e.target.value,
                useCustom: true,
              })
            }
            placeholder={t.customQuotePlaceholder}
            className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm italic text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
        )}
      </WidgetSettingsModal>
    </div>
  )
}
