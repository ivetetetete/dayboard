import { useEffect, useState } from 'react'
import { translations } from '../i18n/translations'
import type {
  AppearanceSettings,
  BoardState,
  Language,
  WidgetInstance,
  WidgetType,
} from '../types'

const STORAGE_KEY = 'dayboard_state_v1'

function clampSpan(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)))
}

function normalizeWidget(w: Partial<WidgetInstance>): WidgetInstance {
  let colSpan = w.colSpan
  let rowSpan = w.rowSpan

  if (typeof colSpan !== 'number' || typeof rowSpan !== 'number') {
    switch (w.size) {
      case '1x1':
        colSpan = 1
        rowSpan = 2
        break
      case '2x1':
        colSpan = 2
        rowSpan = 2
        break
      case '1x2':
        colSpan = 1
        rowSpan = 3
        break
      case '2x2':
        colSpan = 2
        rowSpan = 3
        break
      default:
        colSpan = w.type === 'clock' || w.type === 'weather' ? 2 : 2
        rowSpan = w.type === 'clock' || w.type === 'weather' ? 2 : 3
    }
  }

  return {
    ...(w as WidgetInstance),
    colSpan: clampSpan(colSpan, 1, 4),
    rowSpan: clampSpan(rowSpan, 1, 4),
  }
}

export function createWidget(
  type: WidgetType,
  language: Language,
  colSpan?: number,
  rowSpan?: number,
): WidgetInstance {
  const t = translations[language]
  const id = crypto.randomUUID()

  switch (type) {
    case 'clock':
      return {
        id,
        type: 'clock',
        title: t.widgetClock,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        clockConfig: {
          use24h: true,
          showSeconds: false,
          greetingName: '',
        },
      }
    case 'todo':
      return {
        id,
        type: 'todo',
        title: t.widgetTodo,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 3,
        todos: [
          {
            id: crypto.randomUUID(),
            text:
              language === 'ca'
                ? 'Personalitzar la meva paleta de colors'
                : language === 'en'
                  ? 'Customize my color palette'
                  : 'Personalizar mi paleta de colores',
            done: false,
            createdAt: Date.now(),
          },
          {
            id: crypto.randomUUID(),
            text:
              language === 'ca'
                ? 'Afegir un recordatori al calendari'
                : language === 'en'
                  ? 'Add a reminder to the calendar'
                  : 'Añadir un recordatorio al calendario',
            done: false,
            createdAt: Date.now() - 1000,
          },
        ],
      }
    case 'calendar':
      return {
        id,
        type: 'calendar',
        title: t.widgetCalendar,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 3,
        events: [],
      }
    case 'weather':
      return {
        id,
        type: 'weather',
        title: t.widgetWeather,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        weatherConfig: {
          city: 'Barcelona',
          country: 'ES',
          lat: 41.3874,
          lon: 2.1686,
          unit: 'c',
        },
      }
    case 'notes':
      return {
        id,
        type: 'notes',
        title: t.widgetNotes,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        noteText: '',
      }
    case 'pomodoro':
      return {
        id,
        type: 'pomodoro',
        title: t.widgetPomodoro,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        pomodoroConfig: {
          focusMinutes: 25,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          soundEnabled: true,
        },
      }
    case 'bookmarks':
      return {
        id,
        type: 'bookmarks',
        title: t.widgetBookmarks,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 1,
        bookmarks: [
          { id: crypto.randomUUID(), title: 'Spotify', url: 'https://open.spotify.com' },
          { id: crypto.randomUUID(), title: 'Gmail', url: 'https://mail.google.com' },
          { id: crypto.randomUUID(), title: 'YouTube', url: 'https://youtube.com' },
        ],
      }
    case 'habits':
      return {
        id,
        type: 'habits',
        title: t.widgetHabits,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        habits: [
          {
            id: crypto.randomUUID(),
            name:
              language === 'ca'
                ? 'Beure aigua'
                : language === 'en'
                  ? 'Drink water'
                  : 'Beber agua',
            completedDates: [],
          },
          {
            id: crypto.randomUUID(),
            name:
              language === 'ca'
                ? 'Llegir 15 min'
                : language === 'en'
                  ? 'Read 15 min'
                  : 'Leer 15 min',
            completedDates: [],
          },
        ],
      }
    case 'countdown': {
      const future = new Date()
      future.setDate(future.getDate() + 30)
      const y = future.getFullYear()
      const m = String(future.getMonth() + 1).padStart(2, '0')
      const d = String(future.getDate()).padStart(2, '0')
      return {
        id,
        type: 'countdown',
        title: t.widgetCountdown,
        colSpan: colSpan ?? 1,
        rowSpan: rowSpan ?? 2,
        countdowns: [
          {
            id: crypto.randomUUID(),
            title:
              language === 'ca'
                ? 'Pròxima escapada'
                : language === 'en'
                  ? 'Next getaway'
                  : 'Próxima escapada',
            date: `${y}-${m}-${d}`,
          },
        ],
      }
    }
    case 'photo':
      return {
        id,
        type: 'photo',
        title: t.widgetPhoto,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        photos: [],
      }
    case 'quote':
      return {
        id,
        type: 'quote',
        title: t.widgetQuote,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 1,
        quoteConfig: {
          customQuote: '',
          useCustom: false,
        },
      }
    case 'spotify':
      return {
        id,
        type: 'spotify',
        title: t.widgetSpotify,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        spotifyConfig: {
          clientId: import.meta.env.VITE_SPOTIFY_CLIENT_ID ?? '',
        },
      }
    case 'search':
      return {
        id,
        type: 'search',
        title: t.widgetSearch,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 1,
        searchConfig: {
          engine: 'google',
          openInNewTab: true,
          searchBoard: true,
        },
      }
    case 'mood':
      return {
        id,
        type: 'mood',
        title: t.widgetMood,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        moodEntries: [],
      }
    case 'pet':
      return {
        id,
        type: 'pet',
        title: t.widgetPet,
        colSpan: colSpan ?? 2,
        rowSpan: rowSpan ?? 2,
        petState: {
          pet: 'lana',
          hunger: 85,
          happiness: 90,
          energy: 85,
          xp: 0,
          sleeping: false,
          lastUpdatedAt: Date.now(),
        },
      }
  }
}

export function createDefaultState(language: Language = 'es'): BoardState {
  return {
    boardName: 'Dayboard',
    language,
    appearance: {
      palette: 'linen',
      customAccent: null,
      cardStyle: 'solid',
      radius: 'rounded',
      bgStyle: 'gradient',
      density: 'normal',
      fontStyle: 'modern',
      columns: 4,
    },
    widgets: [
      createWidget('clock', language, 2, 2),
      createWidget('weather', language, 2, 2),
      createWidget('todo', language, 2, 3),
      createWidget('calendar', language, 2, 3),
    ],
  }
}

function loadState(): BoardState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState('es')
    const parsed = JSON.parse(raw) as Partial<BoardState>
    const fallback = createDefaultState(parsed.language ?? 'es')
    return {
      boardName: parsed.boardName ?? fallback.boardName,
      language: parsed.language ?? fallback.language,
      appearance: { ...fallback.appearance, ...(parsed.appearance ?? {}) },
      widgets: Array.isArray(parsed.widgets)
        ? parsed.widgets.map(normalizeWidget)
        : fallback.widgets,
    }
  } catch {
    return createDefaultState('es')
  }
}

export type LayoutPreset = 'balanced' | 'focus' | 'compact'

export function useBoardState() {
  const [state, setState] = useState<BoardState>(() => loadState())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  const setLanguage = (language: Language) => {
    setState((prev) => ({ ...prev, language }))
  }

  const setBoardName = (boardName: string) => {
    setState((prev) => ({ ...prev, boardName }))
  }

  const updateAppearance = (patch: Partial<AppearanceSettings>) => {
    setState((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }))
  }

  const updateWidget = (
    id: string,
    updater: (w: WidgetInstance) => WidgetInstance,
  ) => {
    setState((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) => (w.id === id ? updater(w) : w)),
    }))
  }

  const addWidget = (type: WidgetType) => {
    setState((prev) => {
      if (prev.widgets.some((w) => w.type === type)) return prev
      return {
        ...prev,
        widgets: [...prev.widgets, createWidget(type, prev.language)],
      }
    })
  }

  const removeWidget = (id: string) => {
    setState((prev) => ({
      ...prev,
      widgets: prev.widgets.filter((w) => w.id !== id),
    }))
  }

  const reorderWidgets = (fromId: string, toId: string) => {
    if (fromId === toId) return
    setState((prev) => {
      const list = [...prev.widgets]
      const fromIndex = list.findIndex((w) => w.id === fromId)
      const toIndex = list.findIndex((w) => w.id === toId)
      if (fromIndex === -1 || toIndex === -1) return prev
      const [moved] = list.splice(fromIndex, 1)
      list.splice(toIndex, 0, moved)
      return { ...prev, widgets: list }
    })
  }

  const moveWidgetByOffset = (id: string, offset: -1 | 1) => {
    setState((prev) => {
      const idx = prev.widgets.findIndex((w) => w.id === id)
      const target = idx + offset
      if (idx === -1 || target < 0 || target >= prev.widgets.length) return prev
      const list = [...prev.widgets]
      const [moved] = list.splice(idx, 1)
      list.splice(target, 0, moved)
      return { ...prev, widgets: list }
    })
  }

  const applyLayoutPreset = (preset: LayoutPreset) => {
    setState((prev) => {
      const sizesByPreset: Record<
        LayoutPreset,
        Record<WidgetType, [number, number]>
      > = {
        balanced: {
          clock: [2, 2],
          weather: [2, 2],
          todo: [2, 3],
          calendar: [2, 3],
          notes: [2, 2],
          pomodoro: [2, 2],
          bookmarks: [2, 1],
          habits: [2, 2],
          countdown: [1, 2],
          photo: [2, 2],
          quote: [2, 1],
          spotify: [2, 2],
          search: [2, 1],
          mood: [2, 2],
          pet: [2, 2],
        },
        focus: {
          clock: [2, 2],
          weather: [1, 2],
          todo: [2, 3],
          calendar: [1, 3],
          notes: [2, 2],
          pomodoro: [1, 2],
          bookmarks: [2, 1],
          habits: [2, 2],
          countdown: [1, 2],
          photo: [1, 2],
          quote: [2, 1],
          spotify: [2, 2],
          search: [2, 1],
          mood: [1, 2],
          pet: [1, 2],
        },
        compact: {
          clock: [1, 1],
          weather: [1, 2],
          todo: [1, 3],
          calendar: [1, 3],
          notes: [1, 2],
          pomodoro: [1, 2],
          bookmarks: [1, 1],
          habits: [1, 2],
          countdown: [1, 1],
          photo: [1, 2],
          quote: [1, 1],
          spotify: [2, 1],
          search: [2, 1],
          mood: [1, 2],
          pet: [1, 1],
        },
      }
      const map = sizesByPreset[preset]
      return {
        ...prev,
        appearance: {
          ...prev.appearance,
          columns: preset === 'focus' ? 3 : 4,
          density: preset === 'compact' ? 'compact' : 'normal',
        },
        widgets: prev.widgets.map((w) => {
          const [colSpan, rowSpan] = map[w.type]
          return { ...w, colSpan, rowSpan }
        }),
      }
    })
  }

  const resetBoard = () => {
    setState((prev) => createDefaultState(prev.language))
  }

  const importState = (rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<BoardState>
      if (!parsed || !Array.isArray(parsed.widgets)) return false
      const fallback = createDefaultState(parsed.language ?? 'es')
      setState({
        boardName: parsed.boardName ?? fallback.boardName,
        language: parsed.language ?? fallback.language,
        appearance: { ...fallback.appearance, ...(parsed.appearance ?? {}) },
        widgets: parsed.widgets.map(normalizeWidget),
      })
      return true
    } catch {
      return false
    }
  }

  return {
    state,
    setLanguage,
    setBoardName,
    updateAppearance,
    updateWidget,
    addWidget,
    removeWidget,
    reorderWidgets,
    moveWidgetByOffset,
    applyLayoutPreset,
    resetBoard,
    importState,
  }
}
