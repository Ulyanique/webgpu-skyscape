import { describe, expect, it } from 'vitest'

import { shouldTogglePauseOnSpace, type KeyEventLike } from './keyboard'

const baseEvent = (overrides: Partial<KeyEventLike> = {}): KeyEventLike => ({
  code: 'Space',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  defaultPrevented: false,
  targetTag: 'body',
  targetRole: null,
  isContentEditable: false,
  ...overrides
})

const ready = { started: true, settingsOpen: false }

describe('shouldTogglePauseOnSpace', () => {
  it('toggles pause on Space during flight', () => {
    expect(shouldTogglePauseOnSpace(baseEvent(), ready)).toBe(true)
  })

  it('ignores when the demo has not started or settings are open', () => {
    expect(shouldTogglePauseOnSpace(baseEvent(), { started: false, settingsOpen: false })).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent(), { started: true, settingsOpen: true })).toBe(false)
  })

  it('ignores non-Space keys and modified/default-prevented events', () => {
    expect(shouldTogglePauseOnSpace(baseEvent({ code: 'KeyP' }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ ctrlKey: true }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ metaKey: true }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ altKey: true }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ defaultPrevented: true }), ready)).toBe(false)
  })

  it('ignores typing/focus targets that own Space behavior', () => {
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'input' }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'textarea' }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'select' }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ isContentEditable: true }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'button' }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'a' }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'div', targetRole: 'button' }), ready)).toBe(false)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'div', targetRole: 'link' }), ready)).toBe(false)
  })

  it('allows neutral targets (canvas/body/null)', () => {
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'canvas' }), ready)).toBe(true)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: 'div' }), ready)).toBe(true)
    expect(shouldTogglePauseOnSpace(baseEvent({ targetTag: null }), ready)).toBe(true)
  })
})
