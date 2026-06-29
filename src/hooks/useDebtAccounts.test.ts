import { describe, expect, it } from 'vitest'
import { mapAccountsToDebts } from './useDebtAccounts'
import { DEBT_CONFIG } from '../config/debts'
import type { FinancialAccount } from '../types'

describe('mapAccountsToDebts', () => {
  it('maps accounts to mastercard and loc balances using absolute values', () => {
    const accounts: FinancialAccount[] = [
      {
        account_key: 'a1',
        account_group_key: DEBT_CONFIG.mastercard.accountGroupKey,
        name: 'MC',
        balance: -2500,
        currency: 'CAD',
        last_updated_at: '2026-06-01T00:00:00Z',
      },
      {
        account_key: 'a2',
        account_group_key: DEBT_CONFIG.loc.accountGroupKey,
        name: 'LOC',
        balance: -18000,
        currency: 'CAD',
        last_updated_at: '2026-06-10T00:00:00Z',
      },
    ]
    const result = mapAccountsToDebts(accounts)
    expect(result.mastercard.balance).toBe(2500)
    expect(result.loc.balance).toBe(18000)
    expect(result.mastercard.label).toBe(DEBT_CONFIG.mastercard.label)
    expect(result.loc.lastUpdatedAt).toBe('2026-06-10T00:00:00Z')
  })

  it('sums multiple accounts within the same group', () => {
    const accounts: FinancialAccount[] = [
      { account_key: 'a1', account_group_key: DEBT_CONFIG.mastercard.accountGroupKey, name: 'MC1', balance: -1000, currency: 'CAD' },
      { account_key: 'a2', account_group_key: DEBT_CONFIG.mastercard.accountGroupKey, name: 'MC2', balance: -500, currency: 'CAD' },
    ]
    expect(mapAccountsToDebts(accounts).mastercard.balance).toBe(1500)
  })

  it('ignores accounts outside the configured debt groups', () => {
    const accounts: FinancialAccount[] = [
      { account_key: 'a1', account_group_key: 'uagr_other', name: 'Checking', balance: 5000, currency: 'CAD' },
    ]
    const result = mapAccountsToDebts(accounts)
    expect(result.mastercard.balance).toBe(0)
    expect(result.loc.balance).toBe(0)
  })
})
