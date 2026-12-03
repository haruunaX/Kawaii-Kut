import { ClippingGroup } from '@erase2d/fabric'
import { Path, Rect } from 'fabric'
import { describe, expect, it } from 'vitest'
import { reviveObjects, serializeObjects } from './serialize'

describe('sticker serialization', () => {
  it('keeps an erased object erasable with its eraser clip after a round trip', async () => {
    const rect = new Rect({ width: 100, height: 80, fill: '#ffb7d5' })
    rect.set('erasable', true)
    rect.clipPath = new ClippingGroup([new Path('M0 0 L40 40', { stroke: 'black', strokeWidth: 10 })], {})

    const json = JSON.parse(JSON.stringify(serializeObjects([rect])))
    const [revived] = await reviveObjects(json)

    expect(revived.get('erasable')).toBe(true)
    expect(revived.clipPath).toBeInstanceOf(ClippingGroup)
    expect((revived.clipPath as ClippingGroup).getObjects()).toHaveLength(1)
  })
})
