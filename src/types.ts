export type Language = 'es' | 'ca' | 'en'

export type PaletteId =
  | 'linen'
  | 'matcha'
  | 'lavender'
  | 'peach'
  | 'sky'
  | 'midnight'
  | 'forest'

export type CardStyle = 'solid' | 'glass' | 'outlined'
export type RadiusStyle = 'sharp' | 'rounded' | 'pill'
export type BgStyle = 'plain' | 'gradient' | 'dots'
export type Density = 'compact' | 'normal' | 'spacious'
export type FontStyle = 'modern' | 'editorial'

export type WidgetType =
  | 'clock'
  | 'todo'
  | 'calendar'
  | 'weather'
  | 'notes'
  | 'pomodoro'
  | 'bookmarks'
  | 'habits'
  | 'countdown'
  | 'photo'
  | 'quote'
  | 'spotify'
  | 'search'
  | 'mood'
  | 'pet'

export type WidgetSize = '1x1' | '2x1' | '1x2' | '2x2'

export interface TodoItem {
  id: string
  text: string
  done: boolean
  createdAt: number
}

export interface CalendarEvent {
  id: string
  date: string // YYYY-MM-DD
  title: string
  time?: string
}

export interface WeatherConfig {
  city: string
  country: string
  lat: number
  lon: number
  unit: 'c' | 'f'
}

export type ClockVisualStyle = 'digital' | 'clean' | 'minimal'

export interface ClockConfig {
  use24h: boolean
  showSeconds: boolean
  greetingName: string
  showGreeting?: boolean
  showDate?: boolean
  visualStyle?: ClockVisualStyle
}

export interface BookmarkItem {
  id: string
  title: string
  url: string
  customIcon?: string
}

export interface HabitItem {
  id: string
  name: string
  completedDates: string[] // YYYY-MM-DD
}

export interface CountdownItem {
  id: string
  title: string
  date: string // YYYY-MM-DD
  time?: string // HH:MM (optional)
  /** @deprecated kept for backwards compatibility */
  emoji?: string
}

export interface PhotoItem {
  id: string
  src: string
  caption?: string
}

export interface PomodoroConfig {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  soundEnabled: boolean
}

export interface QuoteConfig {
  customQuote: string
  useCustom: boolean
}

export interface SpotifyConfig {
  clientId: string
}

export type SearchEngineId =
  | 'google'
  | 'duckduckgo'
  | 'youtube'
  | 'wikipedia'
  | 'github'

export interface SearchConfig {
  engine: SearchEngineId
  openInNewTab: boolean
  searchBoard: boolean
}

export type MoodLevel = 1 | 2 | 3 | 4 | 5

export interface MoodEntry {
  date: string // YYYY-MM-DD
  level: MoodLevel
  note?: string
  updatedAt: number
}

export type PetKind = 'lana' | 'olaf'

export interface PetState {
  pet: PetKind
  hunger: number // 0..100
  happiness: number // 0..100
  energy: number // 0..100
  xp: number
  sleeping: boolean
  lastUpdatedAt: number
}

export interface WidgetInstance {
  id: string
  type: WidgetType
  title: string
  colSpan: number // 1..4
  rowSpan: number // 1..4
  /** @deprecated kept for backwards compatibility with saved boards */
  size?: WidgetSize
  clockConfig?: ClockConfig
  weatherConfig?: WeatherConfig
  todos?: TodoItem[]
  events?: CalendarEvent[]
  noteText?: string
  pomodoroConfig?: PomodoroConfig
  bookmarks?: BookmarkItem[]
  habits?: HabitItem[]
  countdowns?: CountdownItem[]
  photos?: PhotoItem[]
  quoteConfig?: QuoteConfig
  spotifyConfig?: SpotifyConfig
  searchConfig?: SearchConfig
  moodEntries?: MoodEntry[]
  petState?: PetState
}

export interface AppearanceSettings {
  palette: PaletteId
  customAccent: string | null
  cardStyle: CardStyle
  radius: RadiusStyle
  bgStyle: BgStyle
  density: Density
  fontStyle: FontStyle
  columns: 3 | 4
}

export interface BoardState {
  boardName: string
  language: Language
  appearance: AppearanceSettings
  widgets: WidgetInstance[]
}
