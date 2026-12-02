export const WORLD_IDS = ['sunset', 'ocean', 'meadow', 'night', 'space', 'paper'] as const

export type WorldId = (typeof WORLD_IDS)[number]

export type Point = { x: number; y: number }

export type Stroke = {
  color: string
  size: number
  points: Point[]
  erase: boolean
}

export const STICKER_IDS = [
  'rumi',
  'mira',
  'zoey',
  'derpy',
  'star',
  'heart',
  'sun',
  'flower',
  'moon',
  'butterfly',
] as const

export type StickerId = (typeof STICKER_IDS)[number]

export type Stamp = {
  id: StickerId
  x: number
  y: number
  size: number
}

export type Mark = { kind: 'stroke'; stroke: Stroke } | { kind: 'stamp'; stamp: Stamp }

export type Action =
  | { type: 'scene'; id: WorldId }
  | { type: 'fill'; color: string }
  | { type: 'stroke'; stroke: Stroke }
  | { type: 'stamp'; stamp: Stamp }

export type Folded = {
  world: WorldId
  fill: string | null
  picture: Mark[]
}

export type Magic = 'off' | 'hologram' | 'glow' | 'sparkle' | 'rainbow'

export type StudioTab = 'paint' | 'world' | 'magic' | 'stickers'

export type DrawTool = 'draw' | 'idle' | StickerId

export type BrushId = 's' | 'm' | 'l'

export type StageHandle = {
  toBlob: () => Promise<Blob | null>
  listenForTilt: () => void
}
