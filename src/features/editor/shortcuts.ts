/** Should a key press go to the sticker editor's shortcuts? */
export function shouldHandleShortcut(opts: {
  /** the editor is the visible view */
  active: boolean
  target: EventTarget | null
  /** a text object on the canvas is being typed into */
  editingText: boolean
}): boolean {
  if (!opts.active || opts.editingText) return false
  const el = opts.target as HTMLElement | null
  if (el?.tagName && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return false
  if (el?.isContentEditable) return false
  return true
}
