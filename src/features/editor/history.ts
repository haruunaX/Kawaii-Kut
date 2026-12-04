export type History<T> = {
  current(): T
  push(state: T): void
  undo(): T | null
  redo(): T | null
  canUndo(): boolean
  canRedo(): boolean
  reset(state: T): void
}

/** Linear undo/redo stack that keeps at most `limit` states (including the current one). */
export function createHistory<T>(initial: T, limit = 50): History<T> {
  let past: T[] = []
  let present = initial
  let future: T[] = []

  return {
    current: () => present,
    push(state) {
      past.push(present)
      if (past.length > limit - 1) past = past.slice(past.length - (limit - 1))
      present = state
      future = []
    },
    undo() {
      const prev = past.pop()
      if (prev === undefined) return null
      future.push(present)
      present = prev
      return present
    },
    redo() {
      const next = future.pop()
      if (next === undefined) return null
      past.push(present)
      present = next
      return present
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    reset(state) {
      past = []
      future = []
      present = state
    },
  }
}
