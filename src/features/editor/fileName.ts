const pad = (n: number) => String(n).padStart(2, '0')

/** Download file name for a sticker: `kawaii-kut-<slug>.png`, or a timestamp when unnamed. */
export function fileNameFor(name: string | undefined, now: Date): string {
  const slug = (name ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (slug) return `kawaii-kut-${slug}.png`
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `kawaii-kut-${stamp}.png`
}
