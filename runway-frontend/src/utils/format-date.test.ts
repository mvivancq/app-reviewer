import { describe, expect, it } from 'vitest'
import { formatSubmittedAt } from './format-date'

describe('formatSubmittedAt', () => {
  it('formats a valid ISO date', () => {
    const formatted = formatSubmittedAt('2026-05-23T13:27:56-07:00')
    expect(formatted).not.toBe('2026-05-23T13:27:56-07:00')
    expect(formatted.length).toBeGreaterThan(0)
  })

  it('returns original string when date is invalid', () => {
    expect(formatSubmittedAt('not-a-date')).toBe('not-a-date')
  })
})
