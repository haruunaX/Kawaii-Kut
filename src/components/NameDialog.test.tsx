import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NameDialog } from './NameDialog'

afterEach(cleanup)

function setup(overrides: Partial<React.ComponentProps<typeof NameDialog>> = {}) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <NameDialog
      open
      title="Name your sticker"
      defaultName="Sticker 1"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...overrides}
    />,
  )
  return { onConfirm, onCancel, input: screen.getByRole('textbox') as HTMLInputElement }
}

describe('NameDialog', () => {
  it('renders nothing when closed', () => {
    render(<NameDialog open={false} title="T" defaultName="x" onConfirm={vi.fn()} onCancel={vi.fn()} />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('is a modal dialog labelled by its title with the name prefilled', () => {
    const { input } = setup()
    const dialog = screen.getByRole('dialog', { name: 'Name your sticker' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(input.value).toBe('Sticker 1')
    expect(input.maxLength).toBe(40)
    expect(document.activeElement).toBe(input)
  })

  it('confirms the typed name on Enter', () => {
    const { input, onConfirm } = setup()
    fireEvent.change(input, { target: { value: '  Bunny  ' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onConfirm).toHaveBeenCalledWith('Bunny')
  })

  it('confirms with the button using a custom label', () => {
    const { onConfirm } = setup({ confirmLabel: 'Save' })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onConfirm).toHaveBeenCalledWith('Sticker 1')
  })

  it('cancels on Escape', () => {
    const { input, onCancel } = setup()
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(onCancel).toHaveBeenCalled()
  })

  it('cancels on backdrop click but not on panel click', () => {
    const { onCancel } = setup()
    fireEvent.click(screen.getByRole('dialog'))
    expect(onCancel).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('name-dialog-backdrop'))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('disables confirm when the name is blank and ignores Enter', () => {
    const { input, onConfirm } = setup()
    fireEvent.change(input, { target: { value: '   ' } })
    const confirm = screen.getByRole('button', { name: 'OK' }) as HTMLButtonElement
    expect(confirm.disabled).toBe(true)
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('runs the secondary action with the current name', () => {
    const onClick = vi.fn()
    const { input } = setup({ secondaryAction: { label: 'Save as new', onClick } })
    fireEvent.change(input, { target: { value: 'Kitty' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save as new' }))
    expect(onClick).toHaveBeenCalledWith('Kitty')
  })
})
