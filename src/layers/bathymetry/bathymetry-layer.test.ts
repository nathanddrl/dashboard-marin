import { Mesh, Scene, type DataTexture } from 'three/webgpu'
import { describe, expect, it, vi } from 'vitest'
import type { HeightMap } from '@/data/height-map'
import {
  approachSeaLevel,
  BathymetryLayer,
  type BathymetryOptions,
} from '@/layers/bathymetry/bathymetry-layer'
import { validateMeta } from '@/shared/layer-meta'
import { createAppState } from '@/shared/app-state'

const map: HeightMap = { width: 4, height: 2, heights: new Int16Array(8) }

function createLayer(options: BathymetryOptions = {}): BathymetryLayer {
  return new BathymetryLayer(createAppState().seaLevel, {
    segments: 8,
    loadHeights: () => Promise.resolve(map),
    ...options,
  })
}

describe('BathymetryLayer', () => {
  it('déclare une meta valide, modélisée et nuancée', () => {
    const { meta } = createLayer()
    expect(validateMeta(meta)).toBe(meta)
    expect(meta.nature).toBe('modeled')
    expect(meta.note).toContain('mesures directes')
    // La note et le champ disent la même chose.
    expect(meta.note).toContain(`${String((meta.measuredShare ?? 0) * 100)} %`)
    expect(meta.attribution).toContain('doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa')
  })

  it('libère géométrie, matériau et texture une seule fois', async () => {
    const layer = createLayer()
    const scene = new Scene()
    await layer.load()
    layer.attach(scene)
    const mesh = scene.children[0] as Mesh
    const onDispose = vi.fn()
    mesh.geometry.addEventListener('dispose', onDispose)
    const material = mesh.material as Exclude<Mesh['material'], unknown[]>
    material.addEventListener('dispose', onDispose)
    const resources = layer['resources']['items'] as unknown as DataTexture[]
    resources
      .find((item) => (item as Partial<DataTexture>).isDataTexture === true)
      ?.addEventListener('dispose', onDispose)

    layer.dispose()
    layer.dispose()
    expect(onDispose).toHaveBeenCalledTimes(3)
    expect(scene.children).toHaveLength(0)
  })

  it("n'alloue rien si elle est libérée pendant le chargement", async () => {
    let resolve: (map: HeightMap) => void = () => undefined
    let signal: AbortSignal | undefined
    const layer = createLayer({
      loadHeights: (s) => {
        signal = s
        return new Promise((r) => (resolve = r))
      },
    })
    const loading = layer.load()
    layer.dispose()
    resolve(map)
    await loading
    const scene = new Scene()
    layer.attach(scene)
    expect(signal?.aborted).toBe(true)
    expect(scene.children).toHaveLength(0)
  })

  it('garde la visibilité demandée avant le chargement', async () => {
    const layer = createLayer()
    layer.setVisible(false)
    await layer.load()
    const scene = new Scene()
    layer.attach(scene)
    expect(scene.children[0]?.visible).toBe(false)
    layer.dispose()
  })
})

describe('niveau de la mer', () => {
  it("porte dans l'uniform le niveau borné de l'état partagé", () => {
    const { seaLevel } = createAppState()
    const layer = new BathymetryLayer(seaLevel)
    seaLevel.set(-50000)
    for (let i = 0; i < 120; i += 1) layer.update(0, 1 / 60)
    expect(layer['uniforms'].seaLevel.value).toBe(-11000)
    layer.dispose()
  })

  it('approche la cible au même rythme à 30 et 60 images par seconde', () => {
    const slow = approachSeaLevel(0, -4000, 1 / 30)
    const fast = approachSeaLevel(approachSeaLevel(0, -4000, 1 / 60), -4000, 1 / 60)
    expect(fast).toBeCloseTo(slow, 6)
    expect(slow).toBeLessThan(0)
    expect(slow).toBeGreaterThan(-4000)
  })
})
