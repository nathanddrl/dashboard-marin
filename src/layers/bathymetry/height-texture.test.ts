import { DataUtils } from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { COARSE_STEP, createHeightTexture } from '@/layers/bathymetry/height-texture'

describe('createHeightTexture', () => {
  it("restitue l'altitude exacte au mètre sur toute la plage", () => {
    const heights = Int16Array.from([-10930, -10929, -4097, -17, -1, 0, 1, 8627])
    const texture = createHeightTexture({ width: 4, height: 2, heights })
    const data = texture.image.data as Uint16Array
    const decoded = [...heights].map(
      (_, i) =>
        DataUtils.fromHalfFloat(data[i * 2] ?? 0) * COARSE_STEP +
        DataUtils.fromHalfFloat(data[i * 2 + 1] ?? 0),
    )
    expect(decoded).toEqual([...heights])
    texture.dispose()
  })
})
