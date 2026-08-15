import { describe, expect, it } from 'vitest'
import { DEMO_DISCLOSURE } from './demo'

describe('demo disclosure', () => {
  it('names the unsupported product capabilities', () => {
    expect(DEMO_DISCLOSURE).toContain('no accounts')
    expect(DEMO_DISCLOSURE).toContain('payments')
    expect(DEMO_DISCLOSURE).toContain('messaging')
  })
})
