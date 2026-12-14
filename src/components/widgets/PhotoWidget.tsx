import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  ImagePlus,
  Trash2,
} from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type { PhotoItem } from '../../types'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface PhotoWidgetProps {
  photos: PhotoItem[]
  t: Translations
  onUpdatePhotos: (next: PhotoItem[]) => void
}

const MAX_PHOTOS = 24
const SLIDESHOW_MS = 5000

function compressImage(file: File, maxSize = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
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
        resolve(canvas.toDataURL('image/jpeg', 0.76))
      }
      img.onerror = reject
      img.src = String(reader.result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function PhotoWidget({ photos, t, onUpdatePhotos }: PhotoWidgetProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [autoplay, setAutoplay] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [loadingFolder, setLoadingFolder] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)

  const safeIdx = photos.length > 0 ? Math.min(activeIdx, photos.length - 1) : 0
  const current = photos[safeIdx]

  useEffect(() => {
    if (!autoplay || modalOpen || photos.length <= 1) return
    const id = window.setInterval(() => {
      setActiveIdx((idx) => (idx + 1) % photos.length)
    }, SLIDESHOW_MS)
    return () => window.clearInterval(id)
  }, [autoplay, modalOpen, photos.length])

  const processFiles = async (fileList: FileList | null, replaceAll: boolean) => {
    if (!fileList || fileList.length === 0) return
    const imageFiles = Array.from(fileList)
      .filter((f) => f.type.startsWith('image/'))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, MAX_PHOTOS)

    if (imageFiles.length === 0) return
    setLoadingFolder(true)
    try {
      const loaded: PhotoItem[] = []
      for (const file of imageFiles) {
        try {
          const src = await compressImage(file)
          loaded.push({
            id: crypto.randomUUID(),
            src,
            caption: '',
          })
        } catch {
          // Skip unreadable image
        }
      }
      if (loaded.length > 0) {
        const next = replaceAll
          ? loaded
          : [...photos, ...loaded].slice(0, MAX_PHOTOS)
        onUpdatePhotos(next)
        setActiveIdx(replaceAll ? 0 : next.length - loaded.length)
      }
    } finally {
      setLoadingFolder(false)
    }
  }

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await processFiles(e.target.files, false)
    e.target.value = ''
  }

  const handleFolderChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await processFiles(e.target.files, true)
    e.target.value = ''
  }

  const removePhoto = (id: string) => {
    onUpdatePhotos(photos.filter((p) => p.id !== id))
    setActiveIdx(0)
  }

  const updateCaption = (caption: string) => {
    if (!current) return
    onUpdatePhotos(
      photos.map((p) => (p.id === current.id ? { ...p, caption } : p)),
    )
  }

  const folderAttrs = {
    webkitdirectory: '',
    directory: '',
  } as React.InputHTMLAttributes<HTMLInputElement>

  return (
    <div className="group/photo relative flex h-full w-full flex-col overflow-hidden rounded-xl">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesChange}
        className="hidden"
      />
      <input
        ref={folderInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFolderChange}
        className="hidden"
        {...folderAttrs}
      />

      {/* Standard Hover Settings Gear */}
      <WidgetSettingsButton
        onClick={() => setModalOpen(true)}
        title={t.photoSettingsTitle}
        darkOverlay={Boolean(current)}
        className="absolute right-2 top-2 z-10 opacity-0 group-hover/photo:opacity-100 focus:opacity-100"
      />

      {!current ? (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/50 p-4 text-center text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <ImagePlus className="h-7 w-7" />
          <span className="text-xs font-medium">
            {loadingFolder ? '...' : t.photoEmpty}
          </span>
        </button>
      ) : (
        <>
          <img
            key={current.id}
            src={current.src}
            alt={current.caption || ''}
            className="h-full w-full object-cover transition-opacity duration-500"
          />

          {current.caption && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-3 pb-2.5 pt-8">
              <p className="truncate text-xs font-medium text-white">
                {current.caption}
              </p>
            </div>
          )}

          {photos.length > 1 && (
            <>
              <div className="pointer-events-none absolute left-2 top-2 rounded-lg bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-xs">
                {safeIdx + 1} / {photos.length}
              </div>
              <button
                type="button"
                onClick={() =>
                  setActiveIdx((safeIdx - 1 + photos.length) % photos.length)
                }
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white opacity-0 backdrop-blur-xs transition hover:bg-black/75 group-hover/photo:opacity-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((safeIdx + 1) % photos.length)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white opacity-0 backdrop-blur-xs transition hover:bg-black/75 group-hover/photo:opacity-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </>
      )}

      {/* Gallery Settings Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.photoSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        {/* Upload buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90"
          >
            <ImagePlus className="h-4 w-4" />
            {t.uploadPhoto}
          </button>
          <button
            type="button"
            onClick={() => folderInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <FolderOpen className="h-4 w-4" />
            {t.selectFolder}
          </button>
        </div>

        {/* Autoplay toggle */}
        <button
          type="button"
          onClick={() => setAutoplay((a) => !a)}
          className="flex w-full items-center justify-between rounded-xl bg-[var(--surface-subtle)] px-3 py-2.5 text-xs font-medium text-[var(--text)]"
        >
          <span>{t.slideshowLabel}</span>
          <span
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
              autoplay ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                autoplay ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </span>
        </button>

        {/* Current photo caption */}
        {current && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.photoCaptionPlaceholder}
            </label>
            <input
              type="text"
              value={current.caption ?? ''}
              onChange={(e) => updateCaption(e.target.value)}
              placeholder={t.photoCaptionPlaceholder}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
            />
          </div>
        )}

        {/* Thumbnails list to remove */}
        {photos.length > 0 && (
          <div className="space-y-2 border-t border-[var(--border)] pt-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.manageItemsLabel} ({photos.length})
            </label>
            <div className="grid grid-cols-4 gap-2">
              {photos.map((p, idx) => (
                <div
                  key={p.id}
                  className={`group/thumb relative aspect-square overflow-hidden rounded-lg border ${
                    idx === safeIdx
                      ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40'
                      : 'border-[var(--border)]'
                  }`}
                >
                  <img
                    src={p.src}
                    alt=""
                    onClick={() => setActiveIdx(idx)}
                    className="h-full w-full cursor-pointer object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(p.id)}
                    aria-label={t.removePhoto}
                    className="absolute right-1 top-1 rounded-md bg-black/65 p-1 text-white opacity-0 transition hover:bg-rose-600 group-hover/thumb:opacity-100"
                  >
                    <Trash2 className="h-3 w-3" />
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
