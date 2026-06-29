import { create } from 'zustand'
import { TOKEN_STORAGE_KEY } from '../api/eraContext'

export type ColorScheme = 'light' | 'dark'

const COLOR_SCHEME_KEY = 'era_color_scheme'

function readToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

function readColorScheme(): ColorScheme {
  try {
    const stored = localStorage.getItem(COLOR_SCHEME_KEY)
    return stored === 'light' ? 'light' : 'dark' // dark is the default
  } catch {
    return 'dark'
  }
}

interface AppState {
  token: string | null
  colorScheme: ColorScheme
  setToken: (token: string) => void
  clearToken: () => void
  toggleColorScheme: () => void
}

/**
 * Global app state, deliberately limited to auth token + color scheme. Both are
 * mirrored to localStorage so they survive reloads and stay in sync with the
 * Era Context API client (which reads the token from localStorage directly).
 */
export const useAppStore = create<AppState>((set, get) => ({
  token: readToken(),
  colorScheme: readColorScheme(),

  setToken: (token) => {
    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } catch {
      /* ignore storage errors (private mode, quota) */
    }
    set({ token })
  },

  clearToken: () => {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    } catch {
      /* ignore */
    }
    set({ token: null })
  },

  toggleColorScheme: () => {
    const next: ColorScheme = get().colorScheme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(COLOR_SCHEME_KEY, next)
    } catch {
      /* ignore */
    }
    set({ colorScheme: next })
  },
}))
