import type { Action, Folded, WorldId } from './types.ts'

const START_WORLD: WorldId = 'sunset'

export function fold(actions: Action[]): Folded {
  let world: WorldId = START_WORLD
  let fill: string | null = null
  const picture: Folded['picture'] = []

  for (const action of actions) {
    if (action.type === 'scene') {
      world = action.id
      fill = null
    } else if (action.type === 'fill') {
      fill = action.color
    } else if (action.type === 'stroke') {
      picture.push({ kind: 'stroke', stroke: action.stroke })
    } else {
      picture.push({ kind: 'stamp', stamp: action.stamp })
    }
  }

  return { world, fill, picture }
}
