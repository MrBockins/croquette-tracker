import { create } from 'zustand'
import { ANTHROPIC_KEY_STORAGE_KEY, TOKEN_STORAGE_KEY } from '../api/claudeProxy'

export type ColorScheme = 'light' | 'dark'

const COLOR_SCHEME_KEY = 'era_color_scheme'

function readString(key: string): string | null {
  try {
    return localStorage.getItem(key)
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

function writeString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* ignore storage errors (private mode, quota) */
  }
}

function removeString(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

interface AppState {
  /** Era Context MCP token. */
  token: string | null
  /** Anthropic API key. */
  anthropicKey: string | null
  colorScheme: ColorScheme
  setToken: (token: string) => void
  clearToken: () => void
  setAnthropicKey: (key: string) => void
  clearAnthropicKey: () => void
  toggleColorScheme: () => void
}

/**
 * Global app state, deliberately limited to the two API credentials + color
 * scheme. All three are mirrored to localStorage so they survive reloads and
 * stay in sync with the Claude proxy client (which reads the tokens from
 * localStorage directly).
 */
export const useAppStore = create<AppState>((set, get) => ({
  token: readString(TOKEN_STORAGE_KEY),
  anthropicKey: readString(ANTHROPIC_KEY_STORAGE_KEY),
  colorScheme: readColorScheme(),

  setToken: (token) => {
    writeString(TOKEN_STORAGE_KEY, token)
    set({ token })
  },

  clearToken: () => {
    // Clearing the session clears both credentials.
    removeString(TOKEN_STORAGE_KEY)
    set({ token: null })
    get().clearAnthropicKey()
  },

  setAnthropicKey: (key) => {
    writeString(ANTHROPIC_KEY_STORAGE_KEY, key)
    set({ anthropicKey: key })
  },

  clearAnthropicKey: () => {
    removeString(ANTHROPIC_KEY_STORAGE_KEY)
    set({ anthropicKey: null })
  },

  toggleColorScheme: () => {
    const next: ColorScheme = get().colorScheme === 'dark' ? 'light' : 'dark'
    writeString(COLOR_SCHEME_KEY, next)
    set({ colorScheme: next })
  },
}))
