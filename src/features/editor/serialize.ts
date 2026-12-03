import '@erase2d/fabric' // registers ClippingGroup so erased objects can be revived
import { type FabricObject, util } from 'fabric'

/** Extra object properties a saved sticker must keep. */
export const STICKER_PROPS = ['erasable']

export type SerializedObject = Record<string, unknown>

export function serializeObjects(objects: FabricObject[]): SerializedObject[] {
  return objects.map((o) => o.toObject(STICKER_PROPS))
}

export function reviveObjects(json: SerializedObject[]): Promise<FabricObject[]> {
  return util.enlivenObjects<FabricObject>(json)
}
