/** Minimal keyboard event shape for pure shortcut decisions (testable without the DOM). */
export interface KeyEventLike {
  code: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  defaultPrevented: boolean
  /** Lower-cased tag name of the event target, e.g. "input". */
  targetTag: string | null
  targetRole: string | null
  isContentEditable: boolean
}

export interface PauseShortcutState {
  started: boolean
  settingsOpen: boolean
}

/** Whether a Space key press should toggle flight pause. */
export function shouldTogglePauseOnSpace(event: KeyEventLike, state: PauseShortcutState): boolean {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return false
  if (event.code !== 'Space') return false
  const tag = event.targetTag
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.isContentEditable) return false
  // Let native button/link activation win when one is focused.
  if (tag === 'button' || tag === 'a' || event.targetRole === 'button' || event.targetRole === 'link') return false
  if (!state.started || state.settingsOpen) return false
  return true
}

/** Maps a DOM KeyboardEvent to the pure shape used by shortcut decisions. */
export function keyEventLike(event: KeyboardEvent): KeyEventLike {
  const target = event.target as HTMLElement | null
  return {
    code: event.code,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    altKey: event.altKey,
    defaultPrevented: event.defaultPrevented,
    targetTag: target?.tagName?.toLowerCase() ?? null,
    targetRole: target?.getAttribute?.('role') ?? null,
    isContentEditable: target?.isContentEditable ?? false
  }
}
