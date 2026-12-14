import type { Language, PaletteId } from '../types'

export interface PaletteDefinition {
  id: PaletteId
  isDark: boolean
  names: Record<Language, string>
  swatches: [string, string, string]
  vars: {
    bg: string
    bgAccent: string
    bgAccent2: string
    surface: string
    surfaceGlass: string
    surfaceSubtle: string
    border: string
    text: string
    textMuted: string
    accent: string
    accentFg: string
    accentSoft: string
    dotColor: string
  }
}

export const PALETTES: Record<PaletteId, PaletteDefinition> = {
  linen: {
    id: 'linen',
    isDark: false,
    names: { es: 'Lino cálido', ca: 'Lli càlid', en: 'Warm Linen' },
    swatches: ['#F6F2EB', '#FFFFFF', '#C66B3D'],
    vars: {
      bg: '#F6F2EB',
      bgAccent: '#EFE4D4',
      bgAccent2: '#F9F6F0',
      surface: '#FFFFFF',
      surfaceGlass: 'rgba(255, 255, 255, 0.72)',
      surfaceSubtle: '#F3EEE6',
      border: 'rgba(65, 48, 34, 0.10)',
      text: '#261E18',
      textMuted: '#786B60',
      accent: '#C66B3D',
      accentFg: '#FFFFFF',
      accentSoft: 'rgba(198, 107, 61, 0.13)',
      dotColor: 'rgba(65, 48, 34, 0.14)',
    },
  },
  matcha: {
    id: 'matcha',
    isDark: false,
    names: { es: 'Matcha', ca: 'Matcha', en: 'Matcha' },
    swatches: ['#EFF4EE', '#FFFFFF', '#4D7C5B'],
    vars: {
      bg: '#EFF4EE',
      bgAccent: '#DCEAD9',
      bgAccent2: '#F5F9F4',
      surface: '#FFFFFF',
      surfaceGlass: 'rgba(255, 255, 255, 0.74)',
      surfaceSubtle: '#EBF2EA',
      border: 'rgba(35, 62, 43, 0.11)',
      text: '#1B2A20',
      textMuted: '#5D7263',
      accent: '#4D7C5B',
      accentFg: '#FFFFFF',
      accentSoft: 'rgba(77, 124, 91, 0.14)',
      dotColor: 'rgba(35, 62, 43, 0.14)',
    },
  },
  lavender: {
    id: 'lavender',
    isDark: false,
    names: { es: 'Lavanda', ca: 'Lavanda', en: 'Lavender' },
    swatches: ['#F4F1FA', '#FFFFFF', '#7C5CC4'],
    vars: {
      bg: '#F4F1FA',
      bgAccent: '#E7DFF7',
      bgAccent2: '#FBF9FF',
      surface: '#FFFFFF',
      surfaceGlass: 'rgba(255, 255, 255, 0.75)',
      surfaceSubtle: '#EFEBF8',
      border: 'rgba(67, 47, 114, 0.11)',
      text: '#231C35',
      textMuted: '#6D6485',
      accent: '#7C5CC4',
      accentFg: '#FFFFFF',
      accentSoft: 'rgba(124, 92, 196, 0.13)',
      dotColor: 'rgba(67, 47, 114, 0.14)',
    },
  },
  peach: {
    id: 'peach',
    isDark: false,
    names: { es: 'Atardecer', ca: 'Capvespre', en: 'Sunset Peach' },
    swatches: ['#FDF2EE', '#FFFFFF', '#E0645C'],
    vars: {
      bg: '#FDF2EE',
      bgAccent: '#FBE0D7',
      bgAccent2: '#FFF8F5',
      surface: '#FFFFFF',
      surfaceGlass: 'rgba(255, 255, 255, 0.76)',
      surfaceSubtle: '#FAECE7',
      border: 'rgba(116, 48, 42, 0.10)',
      text: '#2E1D1B',
      textMuted: '#866764',
      accent: '#E0645C',
      accentFg: '#FFFFFF',
      accentSoft: 'rgba(224, 100, 92, 0.13)',
      dotColor: 'rgba(116, 48, 42, 0.14)',
    },
  },
  sky: {
    id: 'sky',
    isDark: false,
    names: { es: 'Brisa marina', ca: 'Brisa marina', en: 'Ocean Sky' },
    swatches: ['#EEF5FA', '#FFFFFF', '#2B7BB9'],
    vars: {
      bg: '#EEF5FA',
      bgAccent: '#D8EAF6',
      bgAccent2: '#F6FAFD',
      surface: '#FFFFFF',
      surfaceGlass: 'rgba(255, 255, 255, 0.76)',
      surfaceSubtle: '#E8F1F8',
      border: 'rgba(27, 66, 98, 0.11)',
      text: '#162636',
      textMuted: '#5B7288',
      accent: '#2B7BB9',
      accentFg: '#FFFFFF',
      accentSoft: 'rgba(43, 123, 185, 0.13)',
      dotColor: 'rgba(27, 66, 98, 0.14)',
    },
  },
  midnight: {
    id: 'midnight',
    isDark: true,
    names: { es: 'Noche', ca: 'Nit', en: 'Midnight' },
    swatches: ['#10131C', '#1A1F2E', '#8B80F9'],
    vars: {
      bg: '#10131C',
      bgAccent: '#1B2138',
      bgAccent2: '#131724',
      surface: '#181D2B',
      surfaceGlass: 'rgba(24, 29, 43, 0.72)',
      surfaceSubtle: '#22283A',
      border: 'rgba(255, 255, 255, 0.09)',
      text: '#F2F4F8',
      textMuted: '#99A2B8',
      accent: '#8B80F9',
      accentFg: '#FFFFFF',
      accentSoft: 'rgba(139, 128, 249, 0.18)',
      dotColor: 'rgba(255, 255, 255, 0.11)',
    },
  },
  forest: {
    id: 'forest',
    isDark: true,
    names: { es: 'Bosque oscuro', ca: 'Bosc fosc', en: 'Deep Forest' },
    swatches: ['#0F1714', '#18241F', '#5EC28B'],
    vars: {
      bg: '#0F1714',
      bgAccent: '#192C24',
      bgAccent2: '#121C18',
      surface: '#16211D',
      surfaceGlass: 'rgba(22, 33, 29, 0.74)',
      surfaceSubtle: '#1F2E28',
      border: 'rgba(255, 255, 255, 0.09)',
      text: '#EDF5F1',
      textMuted: '#8FA89C',
      accent: '#5EC28B',
      accentFg: '#0E1C14',
      accentSoft: 'rgba(94, 194, 139, 0.18)',
      dotColor: 'rgba(255, 255, 255, 0.10)',
    },
  },
}

export const PALETTE_LIST = Object.values(PALETTES)

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return `rgba(124, 92, 196, ${alpha})`
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
