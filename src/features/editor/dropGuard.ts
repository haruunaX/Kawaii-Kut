/**
 * Stop the browser from opening a file dropped anywhere outside the canvas (which would leave
 * the page and lose the sticker). Returns a function that removes the guard.
 */
export function guardWindowFileDrops(): () => void {
  const stop = (e: Event) => e.preventDefault()
  window.addEventListener('dragover', stop)
  window.addEventListener('drop', stop)
  return () => {
    window.removeEventListener('dragover', stop)
    window.removeEventListener('drop', stop)
  }
}
