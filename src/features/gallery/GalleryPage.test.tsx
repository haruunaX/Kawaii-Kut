import 'fake-indexeddb/auto'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GalleryPage } from './GalleryPage'
import { deleteSticker, listStickers, saveSticker } from './storage'

const input = (name: string) => ({
  name,
  canvasJson: { version: 1, objects: [] },
  border: { enabled: true, size: 'medium' as const },
  thumbnailDataUrl: 'data:image/png;base64,AAA',
})

beforeEach(async () => {
  for (const s of await listStickers()) await deleteSticker(s.id)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('GalleryPage', () => {
  it('shows the empty state and its button calls onCreate', async () => {
    const onCreate = vi.fn()
    render(<GalleryPage onEdit={vi.fn()} onCreate={onCreate} />)
    expect(await screen.findByText('No stickers yet')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /make your first sticker/i }))
    expect(onCreate).toHaveBeenCalledOnce()
  })

  it('lists saved stickers by name, newest first', async () => {
    await saveSticker(input('Bunny'))
    await new Promise((r) => setTimeout(r, 5))
    await saveSticker(input('Kitty'))
    render(<GalleryPage onEdit={vi.fn()} onCreate={vi.fn()} />)
    const cards = await screen.findAllByRole('listitem')
    expect(cards.map((c) => within(c).getByRole('heading').textContent)).toEqual(['Kitty', 'Bunny'])
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('2')
  })

  it('Edit calls onEdit with the record', async () => {
    const saved = await saveSticker(input('Bunny'))
    const onEdit = vi.fn()
    render(<GalleryPage onEdit={onEdit} onCreate={vi.fn()} />)
    fireEvent.click(await screen.findByRole('button', { name: /edit bunny/i }))
    expect(onEdit).toHaveBeenCalledWith(saved)
  })

  it('Delete removes the card and the stored record', async () => {
    await saveSticker(input('Bunny'))
    await saveSticker(input('Kitty'))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<GalleryPage onEdit={vi.fn()} onCreate={vi.fn()} />)
    fireEvent.click(await screen.findByRole('button', { name: /delete bunny/i }))
    expect(confirm).toHaveBeenCalledWith('Delete "Bunny"?')
    await waitFor(() => expect(screen.queryByText('Bunny')).toBeNull())
    expect(screen.getByText('Kitty')).toBeTruthy()
    expect((await listStickers()).map((s) => s.name)).toEqual(['Kitty'])
  })
})
