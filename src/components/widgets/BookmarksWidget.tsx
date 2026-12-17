import { useRef, useState, type FormEvent } from 'react'
import { ExternalLink, ImagePlus, Plus, Trash2 } from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type { BookmarkItem } from '../../types'
import {
  WidgetActionButton,
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface BookmarksWidgetProps {
  bookmarks: BookmarkItem[]
  t: Translations
  onUpdateBookmarks: (next: BookmarkItem[]) => void
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

function compressIcon(file: File, size = 128): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, size / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = reject
      img.src = String(reader.result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function BookmarksWidget({
  bookmarks,
  t,
  onUpdateBookmarks,
}: BookmarksWidgetProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [customIcon, setCustomIcon] = useState('')
  const iconFileRef = useRef<HTMLInputElement>(null)

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await compressIcon(file)
      setCustomIcon(dataUrl)
    } catch {
      // Ignore invalid image
    }
    e.target.value = ''
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const fullUrl = normalizeUrl(url)
    if (!fullUrl) return
    const label =
      title.trim() || getDomain(fullUrl).replace(/^www\./, '') || fullUrl
    onUpdateBookmarks([
      ...bookmarks,
      {
        id: crypto.randomUUID(),
        title: label,
        url: fullUrl,
        customIcon: customIcon.trim() || undefined,
      },
    ])
    setTitle('')
    setUrl('')
    setCustomIcon('')
  }

  const removeItem = (id: string) => {
    onUpdateBookmarks(bookmarks.filter((b) => b.id !== id))
  }

  return (
    <div className="group/bm relative flex h-full flex-col justify-center">
      <div className="absolute right-0 top-0 z-10 flex items-center gap-1 opacity-0 transition group-hover/bm:opacity-100 focus-within:opacity-100">
        <WidgetActionButton
          onClick={() => setModalOpen(true)}
          title={t.addBookmark}
          variant="accent"
        >
          <Plus className="h-3.5 w-3.5" />
        </WidgetActionButton>
        <WidgetSettingsButton
          onClick={() => setModalOpen(true)}
          title={t.bookmarksSettingsTitle}
        />
      </div>

      {bookmarks.length === 0 ? (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Plus className="h-5 w-5" />
          <span>{t.bookmarksEmpty}</span>
        </button>
      ) : (
        <div className="my-auto grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-2 @sm:grid-cols-[repeat(auto-fill,minmax(78px,1fr))] @sm:gap-2.5">
          {bookmarks.map((item) => {
            const domain = getDomain(item.url)
            const iconSrc =
              item.customIcon ||
              (domain
                ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`
                : '')
            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-subtle)] p-2 text-center transition hover:-translate-y-0.5 hover:ring-1 hover:ring-[var(--accent)] @sm:p-2.5"
              >
                {iconSrc ? (
                  <img
                    src={iconSrc}
                    alt=""
                    className="h-6 w-6 rounded-md object-cover @sm:h-7 @sm:w-7"
                    loading="lazy"
                  />
                ) : (
                  <ExternalLink className="h-5 w-5 text-[var(--accent)]" />
                )}
                <span className="w-full truncate text-[10px] font-medium text-[var(--text)] @sm:text-[11px]">
                  {item.title}
                </span>
              </a>
            )
          })}
        </div>
      )}

      {/* Bookmarks Settings Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.bookmarksSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleAdd} className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.addBookmark}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.bookmarkTitlePlaceholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t.bookmarkUrlPlaceholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <div className="flex items-center gap-1.5">
            {customIcon && (
              <img
                src={customIcon}
                alt=""
                className="h-8 w-8 shrink-0 rounded-lg border border-[var(--border)] object-cover"
              />
            )}
            <input
              type="text"
              value={customIcon.startsWith('data:') ? '' : customIcon}
              onChange={(e) => setCustomIcon(e.target.value)}
              placeholder={t.bookmarkIconPlaceholder}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
            />
            <input
              ref={iconFileRef}
              type="file"
              accept="image/*"
              onChange={handleIconUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => iconFileRef.current?.click()}
              title={t.uploadIcon}
              aria-label={t.uploadIcon}
              className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2 text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ImagePlus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="submit"
            disabled={!url.trim()}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.add}
          </button>
        </form>

        {bookmarks.length > 0 && (
          <div className="space-y-2 border-t border-[var(--border)] pt-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.manageItemsLabel}
            </label>
            <div className="space-y-1.5">
              {bookmarks.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[var(--text)]">
                    {item.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Delete"
                    className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-rose-500/15 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </WidgetSettingsModal>
    </div>
  )
}
