import { describe, expect, it } from 'vitest'
import { getErrorMessage } from './error-message'

describe('getErrorMessage', () => {
  it('returns message from Error', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('boom')
  })

  it('returns string as-is', () => {
    expect(getErrorMessage('plain')).toBe('plain')
  })

  it('returns fallback for unknown values', () => {
    expect(getErrorMessage(null)).toBe('Unknown error')
  })
})
