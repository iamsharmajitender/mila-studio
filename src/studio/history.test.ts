import { describe, expect, it } from 'vitest'
import { fold } from './history.ts'
import type { Action, Stroke } from './types.ts'

const dot: Stroke = {
  color: '#e23b3b',
  size: 12,
  erase: false,
  points: [{ x: 4, y: 8 }],
}

describe('fold', () => {
  it('starts on the sunset with nothing drawn', () => {
    expect(fold([])).toEqual({ world: 'sunset', fill: null, picture: [] })
  })

  it('keeps the drawing when the sky changes', () => {
    const actions: Action[] = [
      { type: 'stroke', stroke: dot },
      { type: 'scene', id: 'ocean' },
    ]
    const folded = fold(actions)
    expect(folded.world).toBe('ocean')
    expect(folded.picture).toEqual([{ kind: 'stroke', stroke: dot }])
  })

  it('lets a fill cover the sky and clears that fill when a world is chosen', () => {
    const actions: Action[] = [
      { type: 'scene', id: 'meadow' },
      { type: 'fill', color: '#2299ff' },
    ]
    expect(fold(actions)).toMatchObject({ world: 'meadow', fill: '#2299ff' })
    expect(fold([...actions, { type: 'scene', id: 'space' }])).toMatchObject({
      world: 'space',
      fill: null,
    })
  })

  it('keeps strokes on top of a filled sky, including an eraser', () => {
    const eraser: Stroke = { ...dot, erase: true, color: '#000000' }
    const folded = fold([
      { type: 'fill', color: '#112233' },
      { type: 'stroke', stroke: dot },
      { type: 'stroke', stroke: eraser },
    ])
    expect(folded.fill).toBe('#112233')
    expect(folded.picture).toEqual([
      { kind: 'stroke', stroke: dot },
      { kind: 'stroke', stroke: eraser },
    ])
  })

  it('keeps a sticker between the strokes around it', () => {
    const stamp = { id: 'star' as const, x: 20, y: 30, size: 84 }
    const folded = fold([
      { type: 'stroke', stroke: dot },
      { type: 'stamp', stamp },
      { type: 'stroke', stroke: { ...dot, points: [{ x: 40, y: 12 }] } },
    ])
    expect(folded.picture.map((mark) => mark.kind)).toEqual(['stroke', 'stamp', 'stroke'])
    expect(folded.picture[1]).toEqual({ kind: 'stamp', stamp })
  })
})
