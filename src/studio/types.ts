export const WORLD_IDS = ['sunset', 'ocean', 'meadow', 'night', 'space', 'paper'] as const

export type WorldId = (typeof WORLD_IDS)[number]

export type Point = { x: number; y: number }

export type Stroke = {
  color: string
  size: number
  points: Point[]
  erase: boolean
}

export type Action =
  | { type: 'scene'; id: WorldId }
  | { type: 'fill'; color: string }
  | { type: 'stroke'; stroke: Stroke }

export type Folded = {
  world: WorldId
  fill: string | null
  picture: Stroke[]
}

export type Magic = 'off' | 'hologram' | 'glow' | 'sparkle' | 'rainbow'

export type StudioTab = 'paint' | 'world' | 'magic'

export type BrushId = 's' | 'm' | 'l'

export type StageHandle = {
  toBlob: () => Promise<Blob | null>
  listenForTilt: () => void
}
