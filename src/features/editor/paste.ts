import { shouldHandleShortcut } from './shortcuts'

/**
 * Should a paste (Ctrl/Cmd+V) add a picture to the sticker? Not while typing sticker text
 * or into a form field: the paste belongs to that text.
 */
export function shouldHandlePaste(opts: { target: EventTarget | null; editingText: boolean }): boolean {
  if (!shouldHandleShortcut({ active: true, ...opts })) return false
  const el = opts.target as HTMLElement | null
  // jsdom and some older browsers lack isContentEditable
  if (el?.closest?.('[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]')) return false
  return true
}
