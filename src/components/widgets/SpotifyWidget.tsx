import { useCallback, useEffect, useState } from 'react'
import {
  Check,
  Copy,
  Disc3,
  ExternalLink,
  LogOut,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type { SpotifyConfig } from '../../types'
import {
  disconnectSpotify,
  getSpotifyRedirectUri,
  getValidSpotifyToken,
  handleSpotifyCallback,
  isSpotifyConnected,
  startSpotifyLogin,
} from '../../utils/spotifyAuth'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface SpotifyWidgetProps {
  config: SpotifyConfig
  colSpan: number
  rowSpan: number
  t: Translations
  onUpdateConfig: (next: SpotifyConfig) => void
}

interface SpotifyTrackInfo {
  title: string
  artist: string
  albumArt: string
  trackUrl: string
  isPlaying: boolean
  isRecent: boolean
  progressMs: number
  durationMs: number
}

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function SpotifyWidget({
  config,
  colSpan,
  rowSpan,
  t,
  onUpdateConfig,
}: SpotifyWidgetProps) {
  const isOneByOne = colSpan === 1 && rowSpan === 1
  const isCompactHeight = rowSpan === 1
  const [connected, setConnected] = useState(() => isSpotifyConnected())
  const [track, setTrack] = useState<SpotifyTrackInfo | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [authError, setAuthError] = useState(false)
  const [copiedUri, setCopiedUri] = useState(false)

  const redirectUri = getSpotifyRedirectUri()
  const isLocalhost = window.location.hostname === 'localhost'
  const effectiveClientId =
    config.clientId || import.meta.env.VITE_SPOTIFY_CLIENT_ID || ''

  const fetchPlayback = useCallback(async () => {
    const token = await getValidSpotifyToken()
    if (!token) {
      setConnected(false)
      setTrack(null)
      return
    }

    try {
      const res = await fetch(
        'https://api.spotify.com/v1/me/player/currently-playing',
        { headers: { Authorization: `Bearer ${token}` } },
      )

      if (res.status === 401) {
        disconnectSpotify()
        setConnected(false)
        setTrack(null)
        return
      }

      if (res.status === 200) {
        const json = await res.json()
        if (json?.item) {
          const item = json.item
          setTrack({
            title: item.name ?? '',
            artist: (item.artists ?? [])
              .map((a: { name: string }) => a.name)
              .join(', '),
            albumArt: item.album?.images?.[0]?.url ?? '',
            trackUrl: item.external_urls?.spotify ?? 'https://open.spotify.com',
            isPlaying: Boolean(json.is_playing),
            isRecent: false,
            progressMs: json.progress_ms ?? 0,
            durationMs: item.duration_ms ?? 0,
          })
          return
        }
      }

      // Nothing playing right now (204) -> fallback to last recently played track
      const recentRes = await fetch(
        'https://api.spotify.com/v1/me/player/recently-played?limit=1',
        { headers: { Authorization: `Bearer ${token}` } },
      )
      if (recentRes.ok) {
        const recentJson = await recentRes.json()
        const last = recentJson?.items?.[0]?.track
        if (last) {
          setTrack({
            title: last.name ?? '',
            artist: (last.artists ?? [])
              .map((a: { name: string }) => a.name)
              .join(', '),
            albumArt: last.album?.images?.[0]?.url ?? '',
            trackUrl: last.external_urls?.spotify ?? 'https://open.spotify.com',
            isPlaying: false,
            isRecent: true,
            progressMs: 0,
            durationMs: last.duration_ms ?? 0,
          })
          return
        }
      }

      setTrack(null)
    } catch {
      // Keep last known track on transient network errors
    }
  }, [])

  // Handle OAuth redirect callback if returning from Spotify
  useEffect(() => {
    let active = true
    handleSpotifyCallback().then((result) => {
      if (!active) return
      if (result === 'connected') {
        setConnected(true)
        setAuthError(false)
        fetchPlayback()
      } else if (result === 'error') {
        setAuthError(true)
        setModalOpen(true)
      }
    })
    return () => {
      active = false
    }
  }, [fetchPlayback])

  // Poll playback every 5 seconds while connected
  useEffect(() => {
    if (!connected) return
    fetchPlayback()
    const id = window.setInterval(fetchPlayback, 5000)
    return () => window.clearInterval(id)
  }, [connected, fetchPlayback])

  // Smooth local 1s progress ticker while playing
  useEffect(() => {
    if (!track?.isPlaying) return
    const id = window.setInterval(() => {
      setTrack((prev) => {
        if (!prev || !prev.isPlaying) return prev
        const nextMs = Math.min(prev.durationMs, prev.progressMs + 1000)
        return { ...prev, progressMs: nextMs }
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [track?.isPlaying])

  const sendPlaybackCommand = async (
    endpoint: string,
    method: 'POST' | 'PUT' = 'POST',
  ) => {
    const token = await getValidSpotifyToken()
    if (!token) return
    try {
      await fetch(`https://api.spotify.com/v1/me/player/${endpoint}`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
      })
      window.setTimeout(fetchPlayback, 350)
    } catch {
      // Ignore (e.g., Spotify Free accounts cannot control playback)
    }
  }

  const handleCopyUri = async () => {
    try {
      await navigator.clipboard.writeText(redirectUri)
      setCopiedUri(true)
      window.setTimeout(() => setCopiedUri(false), 2000)
    } catch {
      // Ignore clipboard errors
    }
  }

  const handleDisconnect = () => {
    disconnectSpotify()
    setConnected(false)
    setTrack(null)
  }

  const progressPct =
    track && track.durationMs > 0
      ? Math.min(100, (track.progressMs / track.durationMs) * 100)
      : 0

  return (
    <div className="group/spotify relative flex h-full w-full flex-col items-center justify-center gap-1.5 overflow-hidden text-center">
      <WidgetSettingsButton
        onClick={() => setModalOpen(true)}
        title={t.spotifySettingsTitle}
        className="absolute right-0 top-0 z-10 opacity-0 group-hover/spotify:opacity-100 focus:opacity-100"
      />

      {!connected ? (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-subtle)]/40 p-3 text-center text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Music2 className="h-6 w-6 shrink-0" />
          <span className="text-xs font-semibold">{t.spotifyNotConnected}</span>
          <span className="rounded-lg bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-fg)]">
            {t.spotifyConnectCta}
          </span>
        </button>
      ) : !track ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center text-[var(--text-muted)]">
          <Disc3 className="h-7 w-7 opacity-60" />
          <p className="text-xs font-medium">{t.spotifyNothingPlaying}</p>
        </div>
      ) : (
        <div
          className={`flex w-full max-w-sm flex-col items-center justify-center ${
            isCompactHeight ? 'gap-1.5' : 'gap-2.5'
          }`}
        >
          {/* Status pill (hidden when 1 row tall) */}
          {!isCompactHeight && (
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[var(--text-muted)] @sm:text-[11px]">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${track.isPlaying
                    ? 'animate-pulse bg-emerald-500'
                    : 'bg-[var(--border)]'
                  }`}
              />
              <span>
                {track.isRecent
                  ? t.spotifyLastPlayed
                  : track.isPlaying
                    ? t.spotifyNowPlaying
                    : t.spotifyPaused}
              </span>
            </div>
          )}

          {/* Album Art + Track Info (horizontally centered above progress bar) */}
          <div className="mx-auto flex w-fit max-w-full items-center justify-center gap-2.5 @sm:gap-3.5">
            <a
              href={track.trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`group/art relative shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] shadow-xs ${
                isCompactHeight
                  ? 'h-10 w-10'
                  : 'h-12 w-12 @xs:h-14 @xs:w-14 @sm:h-16 @sm:w-16'
              }`}
            >
              {track.albumArt ? (
                <img
                  src={track.albumArt}
                  alt={track.title}
                  className="h-full w-full object-cover transition duration-300 group-hover/art:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                  <Music2 className="h-5 w-5" />
                </div>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition group-hover/art:opacity-100">
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </a>

            <div className="min-w-0 text-left">
              <a
                href={track.trackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`block truncate font-display font-bold leading-tight text-[var(--text)] hover:text-[var(--accent)] ${isOneByOne ? 'text-xs' : 'text-sm @sm:text-base'
                  }`}
              >
                {track.title}
              </a>
              <p
                className={`mt-0.5 truncate font-medium text-[var(--text-muted)] ${isOneByOne ? 'text-[11px]' : 'text-xs'
                  }`}
              >
                {track.artist}
              </p>
            </div>
          </div>

          {/* Progress bar */}
          {!track.isRecent && track.durationMs > 0 && (
            <div className="w-full">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-medium tabular-nums text-[var(--text-muted)]">
                <span>{formatMs(track.progressMs)}</span>

                {/* Playback controls below progress bar */}
                {!track.isRecent && (
                  <div className="mt-1 flex items-center justify-center gap-x-2">
                    <button
                      type="button"
                      onClick={() => sendPlaybackCommand('previous', 'POST')}
                      aria-label="Previous"
                      className={`rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] ${
                        isOneByOne || isCompactHeight ? 'p-0.5' : 'p-1'
                      }`}
                    >
                      <SkipBack
                        className={
                          isOneByOne || isCompactHeight ? 'h-3 w-3' : 'h-4 w-4'
                        }
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sendPlaybackCommand(
                          track.isPlaying ? 'pause' : 'play',
                          'PUT',
                        )
                      }
                      aria-label={track.isPlaying ? t.pause : t.start}
                      className={`flex items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs transition hover:opacity-90 ${
                        isOneByOne || isCompactHeight ? 'h-6 w-6' : 'h-8 w-8'
                      }`}
                    >
                      {track.isPlaying ? (
                        <Pause
                          className={
                            isOneByOne || isCompactHeight
                              ? 'h-3 w-3'
                              : 'h-4 w-4'
                          }
                        />
                      ) : (
                        <Play
                          className={`translate-x-0.25 ${
                            isOneByOne || isCompactHeight
                              ? 'h-3 w-3'
                              : 'h-4 w-4'
                          }`}
                        />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => sendPlaybackCommand('next', 'POST')}
                      aria-label="Next"
                      className={`rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] ${
                        isOneByOne || isCompactHeight ? 'p-0.5' : 'p-1'
                      }`}
                    >
                      <SkipForward
                        className={
                          isOneByOne || isCompactHeight ? 'h-3 w-3' : 'h-4 w-4'
                        }
                      />
                    </button>
                  </div>
                )}
                <span>{formatMs(track.durationMs)}</span>
              </div>
            </div>
          )}


        </div>
      )}

      {/* Spotify Settings Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={t.spotifySettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        {authError && (
          <p className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-500">
            {t.spotifyAuthError}
          </p>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.spotifyClientIdLabel}
          </label>
          <input
            type="text"
            value={config.clientId}
            onChange={(e) =>
              onUpdateConfig({ ...config, clientId: e.target.value })
            }
            placeholder={t.spotifyClientIdPlaceholder}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 font-mono text-xs text-[var(--text)] placeholder:font-sans placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.spotifyRedirectUriLabel}
          </label>
          <div className="flex items-center gap-1.5">
            <code className="min-w-0 flex-1 truncate rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-[11px] text-[var(--text)]">
              {redirectUri}
            </code>
            <button
              type="button"
              onClick={handleCopyUri}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-2.5 py-2 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {copiedUri ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  {t.spotifyCopied}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  {t.spotifyCopy}
                </>
              )}
            </button>
          </div>
          {isLocalhost && (
            <button
              type="button"
              onClick={() => {
                window.location.href = window.location.href.replace(
                  '://localhost',
                  '://127.0.0.1',
                )
              }}
              className="w-full rounded-xl bg-amber-500/15 px-3 py-2 text-left text-[11px] font-medium text-amber-500 transition hover:bg-amber-500/25"
            >
              Spotify no acepta localhost → Haz clic aquí para abrir en{' '}
              <code>{redirectUri.replace('://localhost', '://127.0.0.1')}</code>
            </button>
          )}
        </div>

        {connected ? (
          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {t.spotifyConnected}
            </div>
            <button
              type="button"
              onClick={handleDisconnect}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 px-3 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.spotifyDisconnect}
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!effectiveClientId.trim()}
            onClick={() => startSpotifyLogin(effectiveClientId)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-fg)] transition hover:opacity-90 disabled:opacity-40"
          >
            <Music2 className="h-4 w-4" />
            {t.spotifyConnect}
          </button>
        )}
      </WidgetSettingsModal>
    </div>
  )
}
