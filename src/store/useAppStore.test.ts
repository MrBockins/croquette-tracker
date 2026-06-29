import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from './useAppStore'
import { TOKEN_STORAGE_KEY } from '../api/eraContext'

describe('useAppStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useAppStore.setState({ token: null, colorScheme: 'dark' })
  })

  it('setToken saves to the store and localStorage', () => {
    useAppStore.getState().setToken('abc123')
    expect(useAppStore.getState().token).toBe('abc123')
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('abc123')
  })

  it('clearToken removes from the store and localStorage', () => {
    useAppStore.getState().setToken('abc123')
    useAppStore.getState().clearToken()
    expect(useAppStore.getState().token).toBeNull()
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
  })

  it('toggleColorScheme switches between light and dark and persists', () => {
    expect(useAppStore.getState().colorScheme).toBe('dark')
    useAppStore.getState().toggleColorScheme()
    expect(useAppStore.getState().colorScheme).toBe('light')
    expect(localStorage.getItem('era_color_scheme')).toBe('light')
    useAppStore.getState().toggleColorScheme()
    expect(useAppStore.getState().colorScheme).toBe('dark')
    expect(localStorage.getItem('era_color_scheme')).toBe('dark')
  })
})
