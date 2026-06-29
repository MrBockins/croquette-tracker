const STORAGE_KEY = 'era_original_balances'

type Baselines = Record<string, number>

function read(): Baselines {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Baselines) : {}
  } catch {
    return {}
  }
}

function write(values: Baselines): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values))
  } catch {
    /* ignore storage errors */
  }
}

/**
 * Returns the first-recorded balance for a debt, seeding it with `current` the
 * first time it is seen. This becomes the denominator for payoff progress so
 * the bar reflects progress since the user started tracking.
 */
export function getOrRecordOriginalBalance(key: string, current: number): number {
  const values = read()
  if (typeof values[key] !== 'number' || values[key] <= 0) {
    values[key] = current
    write(values)
    return current
  }
  // If the live balance ever exceeds the recorded baseline, raise the baseline.
  if (current > values[key]) {
    values[key] = current
    write(values)
  }
  return values[key]
}
