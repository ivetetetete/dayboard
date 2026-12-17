import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  MapPin,
  RefreshCw,
  Search,
  Sun,
  Wind,
} from 'lucide-react'
import { LOCALE_MAP, type Translations } from '../../i18n/translations'
import type { Language, WeatherConfig } from '../../types'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface WeatherWidgetProps {
  config: WeatherConfig
  colSpan: number
  rowSpan: number
  language: Language
  t: Translations
  onUpdateConfig: (next: WeatherConfig) => void
}

interface WeatherData {
  temperature: number
  apparentTemperature: number
  humidity: number
  windSpeed: number
  weatherCode: number
  daily: Array<{
    date: string
    code: number
    max: number
    min: number
  }>
}

interface GeoResult {
  id: number
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
}

function WeatherIcon({
  code,
  className = 'h-8 w-8',
}: {
  code: number
  className?: string
}) {
  if (code === 0) return <Sun className={className} />
  if (code === 1 || code === 2) return <CloudSun className={className} />
  if (code === 3) return <Cloud className={className} />
  if (code === 45 || code === 48) return <CloudFog className={className} />
  if (code >= 51 && code <= 55) return <CloudDrizzle className={className} />
  if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82)) {
    return <CloudRain className={className} />
  }
  if (code >= 71 && code <= 75) return <CloudSnow className={className} />
  if (code >= 95) return <CloudLightning className={className} />
  return <CloudSun className={className} />
}

function formatTemp(celsius: number, unit: 'c' | 'f'): number {
  if (unit === 'f') return Math.round((celsius * 9) / 5 + 32)
  return Math.round(celsius)
}

export function WeatherWidget({
  config,
  rowSpan,
  language,
  t,
  onUpdateConfig,
}: WeatherWidgetProps) {
  const isCompactHeight = rowSpan === 1
  const [data, setData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeoResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchedOnce, setSearchedOnce] = useState(false)

  const locale = LOCALE_MAP[language]

  const fetchWeather = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${config.lat}&longitude=${config.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Weather fetch failed')
      const json = await res.json()
      setData({
        temperature: json.current.temperature_2m,
        apparentTemperature: json.current.apparent_temperature,
        humidity: json.current.relative_humidity_2m,
        windSpeed: json.current.wind_speed_10m,
        weatherCode: json.current.weather_code,
        daily: (json.daily.time as string[]).slice(1, 4).map((date, idx) => ({
          date,
          code: json.daily.weather_code[idx + 1],
          max: json.daily.temperature_2m_max[idx + 1],
          min: json.daily.temperature_2m_min[idx + 1],
        })),
      })
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [config.lat, config.lon])

  useEffect(() => {
    fetchWeather()
  }, [fetchWeather])

  const handleCitySearch = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    setSearchLoading(true)
    setSearchedOnce(true)
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=5&language=${language}&format=json`
      const res = await fetch(url)
      const json = await res.json()
      setResults(json.results ?? [])
    } catch {
      setResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  const selectCity = (city: GeoResult) => {
    onUpdateConfig({
      ...config,
      city: city.name,
      country: city.country ?? '',
      lat: city.latitude,
      lon: city.longitude,
    })
    setQuery('')
    setResults([])
    setSearchedOnce(false)
    setModalOpen(false)
  }

  const description =
    data !== null
      ? (t.weatherCodes[data.weatherCode] ?? t.weatherCodes[2])
      : ''

  return (
    <div className="group/weather relative flex h-full flex-col justify-between gap-2 overflow-hidden">
      {/* Hover Settings Button */}
      <WidgetSettingsButton
        onClick={() => setModalOpen(true)}
        title={isCompactHeight ? t.weatherDetailsTitle : t.weatherSettingsTitle}
        className={`absolute right-0 top-0 z-10 ${
          isCompactHeight
            ? 'opacity-70 hover:opacity-100'
            : 'opacity-0 group-hover/weather:opacity-100 focus:opacity-100'
        }`}
      />

      {/* Location header (clean, non-cluttered) */}
      <div className="flex shrink-0 items-center gap-1.5 pr-8 text-xs font-medium text-[var(--text)] @sm:text-sm">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
        <span className="truncate">
          {config.city}
          {config.country ? `, ${config.country}` : ''}
        </span>
      </div>

      {loading && !data ? (
        <div className="flex flex-1 items-center justify-center text-sm text-[var(--text-muted)]">
          {t.weatherLoading}
        </div>
      ) : error || !data ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <p className="text-sm text-[var(--text-muted)]">{t.weatherError}</p>
          <button
            type="button"
            onClick={fetchWeather}
            className="rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent)]"
          >
            {t.retry}
          </button>
        </div>
      ) : (
        <>
          <div
            onClick={isCompactHeight ? () => setModalOpen(true) : undefined}
            className={`flex shrink-0 items-center justify-between gap-3 ${
              isCompactHeight ? 'cursor-pointer' : ''
            }`}
          >
            <div className="min-w-0">
              <div
                className={`font-display font-semibold leading-none tracking-tight text-[var(--text)] ${
                  isCompactHeight
                    ? 'text-3xl @sm:text-4xl'
                    : 'text-4xl @sm:text-[2.75rem]'
                }`}
              >
                {formatTemp(data.temperature, config.unit)}°
              </div>
              <p className="mt-1 truncate text-xs font-medium text-[var(--text-muted)]">
                {description}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] @sm:h-12 @sm:w-12">
              <WeatherIcon
                code={data.weatherCode}
                className="h-6 w-6 @sm:h-7 @sm:w-7"
              />
            </div>
          </div>

          {!isCompactHeight && (
            <>
              <div className="hidden shrink-0 grid-cols-3 gap-2 rounded-xl bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs @xs:grid">
                <div>
                  <span className="block truncate text-[10px] text-[var(--text-muted)]">
                    {t.feelsLike}
                  </span>
                  <span className="font-semibold text-[var(--text)]">
                    {formatTemp(data.apparentTemperature, config.unit)}°
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1 truncate text-[10px] text-[var(--text-muted)]">
                    <Droplets className="h-3 w-3 shrink-0" /> {t.humidity}
                  </span>
                  <span className="font-semibold text-[var(--text)]">
                    {Math.round(data.humidity)}%
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1 truncate text-[10px] text-[var(--text-muted)]">
                    <Wind className="h-3 w-3 shrink-0" /> {t.wind}
                  </span>
                  <span className="font-semibold text-[var(--text)]">
                    {Math.round(data.windSpeed)} km/h
                  </span>
                </div>
              </div>

              <div className="grid shrink-0 grid-cols-3 gap-1 border-t border-[var(--border)] pt-1.5 text-center @sm:gap-2">
                {data.daily.map((day) => {
                  const [y, m, d] = day.date.split('-').map(Number)
                  const label = new Intl.DateTimeFormat(locale, {
                    weekday: 'short',
                  }).format(new Date(y, m - 1, d))
                  return (
                    <div
                      key={day.date}
                      className="flex flex-col items-center gap-0.5 rounded-lg py-0.5"
                    >
                      <span className="text-[10px] font-medium capitalize text-[var(--text-muted)] @sm:text-[11px]">
                        {label}
                      </span>
                      <WeatherIcon
                        code={day.code}
                        className="h-3.5 w-3.5 text-[var(--accent)]"
                      />
                      <span className="text-[11px] font-semibold text-[var(--text)]">
                        {formatTemp(day.max, config.unit)}°{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          {formatTemp(day.min, config.unit)}°
                        </span>
                      </span>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </>
      )}

      {/* Weather Details & Settings Modal */}
      <WidgetSettingsModal
        open={modalOpen}
        title={isCompactHeight ? t.weatherDetailsTitle : t.weatherSettingsTitle}
        closeLabel={t.close}
        onClose={() => setModalOpen(false)}
      >
        {/* Full forecast & metrics inside modal (handy when widget is compact) */}
        {data && (
          <div className="space-y-2.5 border-b border-[var(--border)] pb-4">
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs">
              <div>
                <span className="block truncate text-[10px] text-[var(--text-muted)]">
                  {t.feelsLike}
                </span>
                <span className="font-semibold text-[var(--text)]">
                  {formatTemp(data.apparentTemperature, config.unit)}°
                </span>
              </div>
              <div>
                <span className="flex items-center gap-1 truncate text-[10px] text-[var(--text-muted)]">
                  <Droplets className="h-3 w-3 shrink-0" /> {t.humidity}
                </span>
                <span className="font-semibold text-[var(--text)]">
                  {Math.round(data.humidity)}%
                </span>
              </div>
              <div>
                <span className="flex items-center gap-1 truncate text-[10px] text-[var(--text-muted)]">
                  <Wind className="h-3 w-3 shrink-0" /> {t.wind}
                </span>
                <span className="font-semibold text-[var(--text)]">
                  {Math.round(data.windSpeed)} km/h
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center">
              {data.daily.map((day) => {
                const [y, m, d] = day.date.split('-').map(Number)
                const label = new Intl.DateTimeFormat(locale, {
                  weekday: 'short',
                }).format(new Date(y, m - 1, d))
                return (
                  <div
                    key={day.date}
                    className="flex flex-col items-center gap-1 rounded-xl bg-[var(--surface-subtle)]/70 py-2"
                  >
                    <span className="text-[11px] font-medium capitalize text-[var(--text-muted)]">
                      {label}
                    </span>
                    <WeatherIcon
                      code={day.code}
                      className="h-4 w-4 text-[var(--accent)]"
                    />
                    <span className="text-xs font-semibold text-[var(--text)]">
                      {formatTemp(day.max, config.unit)}°{' '}
                      <span className="font-normal text-[var(--text-muted)]">
                        {formatTemp(day.min, config.unit)}°
                      </span>
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* City Search */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.changeCity}
          </label>
          <form onSubmit={handleCitySearch} className="flex gap-1.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchCityPlaceholder}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="rounded-xl bg-[var(--accent)] px-3 py-2 text-[var(--accent-fg)]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {searchLoading && (
            <p className="text-xs text-[var(--text-muted)]">...</p>
          )}
          {!searchLoading && searchedOnce && results.length === 0 && (
            <p className="text-xs text-[var(--text-muted)]">
              {t.noCitiesFound}
            </p>
          )}
          {results.length > 0 && (
            <div className="space-y-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5">
              {results.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => selectCity(city)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-[var(--text)] transition hover:bg-[var(--surface)]"
                >
                  <span className="font-medium">{city.name}</span>
                  <span className="text-[var(--text-muted)]">
                    {[city.admin1, city.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Unit selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.temperatureUnitLabel}
          </label>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-subtle)] p-1">
            {(['c', 'f'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => onUpdateConfig({ ...config, unit })}
                className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                  config.unit === unit
                    ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                °{unit.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Refresh button */}
        <button
          type="button"
          onClick={() => {
            fetchWeather()
            setModalOpen(false)
          }}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:text-[var(--accent)]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {t.retry}
        </button>
      </WidgetSettingsModal>
    </div>
  )
}
