import { useEffect, useRef, type RefObject } from 'react'
import type { Point, Stroke } from './types.ts'

type Style = { color: string; size: number; erase: boolean }

type PointerOptions = {
  getStyle: () => Style
  onLive: (stroke: Stroke | null) => void
  onStroke: (stroke: Stroke) => void
  onShine: (point: Point) => void
  onActive: (active: boolean) => void
}

function toPoint(el: HTMLElement, event: PointerEvent): Point {
  const rect = el.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

export function useDrawingPointer(
  ref: RefObject<HTMLElement | null>,
  options: PointerOptions,
) {
  const optionsRef = useRef(options)

  useEffect(() => {
    optionsRef.current = options
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let current: Stroke | null = null

    const shine = (event: PointerEvent) => {
      optionsRef.current.onShine(toPoint(el, event))
    }

    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return
      event.preventDefault()
      try {
        el.setPointerCapture(event.pointerId)
      } catch {
        // The pointer can vanish before capture on some tablets.
      }
      const style = optionsRef.current.getStyle()
      current = { ...style, points: [toPoint(el, event)] }
      optionsRef.current.onActive(true)
      optionsRef.current.onLive({ ...current, points: current.points.slice() })
      shine(event)
    }

    const move = (event: PointerEvent) => {
      if (!event.isPrimary) return
      shine(event)
      if (!current) return
      const coalesced = event.getCoalescedEvents?.() ?? []
      const samples = coalesced.length > 0 ? coalesced : [event]
      let added = false
      for (const sample of samples) {
        const point = toPoint(el, sample)
        const last = current.points[current.points.length - 1]
        if (last && Math.hypot(point.x - last.x, point.y - last.y) < 1.25) continue
        current.points.push(point)
        added = true
      }
      if (added) optionsRef.current.onLive({ ...current, points: current.points.slice() })
    }

    const up = (event: PointerEvent) => {
      if (!current) return
      const done = { ...current, points: current.points.slice() }
      current = null
      optionsRef.current.onActive(false)
      optionsRef.current.onLive(null)
      optionsRef.current.onStroke(done)
      shine(event)
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [ref])
}
