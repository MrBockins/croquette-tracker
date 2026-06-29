import { describe, expect, it } from 'vitest'
import { mapDebtResponse } from './useDebtAccounts'
import { DEBT_CONFIG } from '../config/debts'
import type { DebtAccountsResponse } from '../types'

const response: DebtAccountsResponse = {
  mastercard: { balance: 5000, currency: 'CAD' },
  loc: { balance: 18000, limit: 30000, currency: 'CAD' },
  fetchedAt: '2026-06-29T12:00:00Z',
}

describe('mapDebtResponse', () => {
  it('maps balances and merges static config', () => {
    const result = mapDebtResponse(response)
    expect(result.mastercard.balance).toBe(5000)
    expect(result.mastercard.label).toBe(DEBT_CONFIG.mastercard.label)
    expect(result.mastercard.interestRate).toBe(DEBT_CONFIG.mastercard.interestRate)
    expect(result.loc.balance).toBe(18000)
    expect(result.loc.limit).toBe(30000)
  })

  it('uses fetchedAt as the last-updated timestamp', () => {
    const result = mapDebtResponse(response)
    expect(result.mastercard.lastUpdatedAt).toBe('2026-06-29T12:00:00Z')
    expect(result.loc.lastUpdatedAt).toBe('2026-06-29T12:00:00Z')
  })

  it('normalizes a negative (signed) balance to the amount owed', () => {
    const signed: DebtAccountsResponse = {
      mastercard: { balance: -2500, currency: 'CAD' },
      loc: { balance: -1000, limit: 30000, currency: 'CAD' },
      fetchedAt: '2026-06-29T12:00:00Z',
    }
    const result = mapDebtResponse(signed)
    expect(result.mastercard.balance).toBe(2500)
    expect(result.loc.balance).toBe(1000)
  })

  it('falls back to the config limit when none is returned', () => {
    const noLimit = {
      mastercard: { balance: 5000, currency: 'CAD' },
      loc: { balance: 18000, currency: 'CAD' },
      fetchedAt: '2026-06-29T12:00:00Z',
    } as DebtAccountsResponse
    const result = mapDebtResponse(noLimit)
    expect(result.loc.limit).toBe(DEBT_CONFIG.loc.limit)
  })
})
