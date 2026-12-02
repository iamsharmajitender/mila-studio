import type { BrushId, Magic, StickerId, WorldId } from './types.ts'

export const COLORS = [
  { id: 'red', value: '#e23b3b', label: 'Red' },
  { id: 'orange', value: '#f08a24', label: 'Orange' },
  { id: 'yellow', value: '#f5c518', label: 'Yellow' },
  { id: 'green', value: '#1f9d57', label: 'Green' },
  { id: 'teal', value: '#149b9b', label: 'Teal' },
  { id: 'blue', value: '#2f6fed', label: 'Blue' },
  { id: 'navy', value: '#2a3d8f', label: 'Navy' },
  { id: 'purple', value: '#7a45d6', label: 'Purple' },
  { id: 'pink', value: '#ef5b9c', label: 'Pink' },
  { id: 'brown', value: '#8a5a34', label: 'Brown' },
  { id: 'white', value: '#fffdf8', label: 'White' },
  { id: 'black', value: '#1c2430', label: 'Black' },
] as const

export const BRUSHES: { id: BrushId; size: number; label: string }[] = [
  { id: 's', size: 10, label: 'Thin brush' },
  { id: 'm', size: 26, label: 'Medium brush' },
  { id: 'l', size: 54, label: 'Big brush' },
]

export const WORLD_CHOICES: { id: WorldId; label: string }[] = [
  { id: 'sunset', label: 'Sunset' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'meadow', label: 'Meadow' },
  { id: 'night', label: 'Night' },
  { id: 'space', label: 'Space' },
  { id: 'paper', label: 'Plain paper' },
]

export const MAGIC_CHOICES: { id: Magic; label: string }[] = [
  { id: 'off', label: 'Plain' },
  { id: 'hologram', label: 'Hologram' },
  { id: 'glow', label: 'Glow' },
  { id: 'sparkle', label: 'Sparkle' },
  { id: 'rainbow', label: 'Rainbow' },
]

export const MAGIC_NOTES: Record<Magic, string> = {
  off: 'Plain shows your real colors.',
  hologram: 'Move your finger. The shine follows you.',
  glow: 'Your lines light up.',
  sparkle: 'Stars sit on your picture.',
  rainbow: 'The colors slowly change.',
}

export const HUNTERS: { id: StickerId; label: string }[] = [
  { id: 'rumi', label: 'Rumi' },
  { id: 'mira', label: 'Mira' },
  { id: 'zoey', label: 'Zoey' },
  { id: 'derpy', label: 'Derpy' },
]

export const STICKERS: { id: StickerId; label: string }[] = [
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'sun', label: 'Sun' },
  { id: 'flower', label: 'Flower' },
  { id: 'moon', label: 'Moon' },
  { id: 'butterfly', label: 'Butterfly' },
]

export const STAMP_SIZE = 84

const HUNTER_STAMPS = new Set<StickerId>(HUNTERS.map((hunter) => hunter.id))

export function stampSize(id: StickerId) {
  return HUNTER_STAMPS.has(id) ? 118 : STAMP_SIZE
}

export const CHEERS = ['Yay!', 'Wow!', 'So pretty!', 'Nice!', 'Love it!'] as const

export function cheerFor(saveNumber: number) {
  const index = ((saveNumber % CHEERS.length) + CHEERS.length) % CHEERS.length
  return CHEERS[index]
}

export const HINT = 'Pick a color and draw with your finger.'
