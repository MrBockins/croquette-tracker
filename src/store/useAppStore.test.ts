import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from './useAppStore'
import { ANTHROPIC_KEY_STORAGE_KEY, TOKEN_STORAGE_KEY } from '../api/claudeProxy'

describe('useAppStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useAppStore.setState({ token: null, anthropicKey: null, colorScheme: 'dark' })
  })

  it('setToken saves to the store and localStorage', () => {
    useAppStore.getState().setToken('fmk-123')
    expect(useAppStore.getState().token).toBe('fmk-123')
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('fmk-123')
  })

  it('setAnthropicKey saves to the store and localStorage', () => {
    useAppStore.getState().setAnthropicKey('sk-ant-123')
    expect(useAppStore.getState().anthropicKey).toBe('sk-ant-123')
    expect(localStorage.getItem(ANTHROPIC_KEY_STORAGE_KEY)).toBe('sk-ant-123')
  })

  it('clearToken also clears the anthropicKey from store and localStorage', () => {
    useAppStore.getState().setToken('fmk-123')
    useAppStore.getState().setAnthropicKey('sk-ant-123')

    useAppStore.getState().clearToken()

    expect(useAppStore.getState().token).toBeNull()
    expect(useAppStore.getState().anthropicKey).toBeNull()
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull()
    expect(localStorage.getItem(ANTHROPIC_KEY_STORAGE_KEY)).toBeNull()
  })

  it('clearAnthropicKey removes only the anthropic key', () => {
    useAppStore.getState().setToken('fmk-123')
    useAppStore.getState().setAnthropicKey('sk-ant-123')

    useAppStore.getState().clearAnthropicKey()

    expect(useAppStore.getState().anthropicKey).toBeNull()
    expect(useAppStore.getState().token).toBe('fmk-123')
    expect(localStorage.getItem(ANTHROPIC_KEY_STORAGE_KEY)).toBeNull()
  })

  it('toggleColorScheme switches between light and dark and persists', () => {
    expect(useAppStore.getState().colorScheme).toBe('dark')
    useAppStore.getState().toggleColorScheme()
    expect(useAppStore.getState().colorScheme).toBe('light')
    expect(localStorage.getItem('era_color_scheme')).toBe('light')
    useAppStore.getState().toggleColorScheme()
    expect(useAppStore.getState().colorScheme).toBe('dark')
  })
})
