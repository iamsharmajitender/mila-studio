import { useEffect, useRef, type RefObject } from 'react'
import { stampSize } from './palette.ts'
import type { DrawTool, Point, Stamp, Stroke } from './types.ts'

type Style = { color: string; size: number; erase: boolean }

type PointerOptions = {
  getStyle: () => Style
  getTool: () => DrawTool
  onLive: (stroke: Stroke | null) => void
  onStroke: (stroke: Stroke) => void
  onLiveStamp: (stamp: Stamp | null) => void
  onStamp: (stamp: Stamp) => void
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
    let stamp: Stamp | null = null

    const shine = (event: PointerEvent) => {
      optionsRef.current.onShine(toPoint(el, event))
    }

    const capture = (event: PointerEvent) => {
      try {
        el.setPointerCapture(event.pointerId)
      } catch {
        // The pointer can vanish before capture on some tablets.
      }
    }

    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return
      event.preventDefault()
      const tool = optionsRef.current.getTool()
      if (tool === 'idle') return
      capture(event)
      const point = toPoint(el, event)
      if (tool === 'draw') {
        const style = optionsRef.current.getStyle()
        current = { ...style, points: [point] }
        optionsRef.current.onActive(true)
        optionsRef.current.onLive({ ...current, points: current.points.slice() })
      } else {
        stamp = { id: tool, x: point.x, y: point.y, size: stampSize(tool) }
        optionsRef.current.onActive(true)
        optionsRef.current.onLiveStamp({ ...stamp })
      }
      shine(event)
    }

    const move = (event: PointerEvent) => {
      if (!event.isPrimary) return
      shine(event)
      if (stamp) {
        const point = toPoint(el, event)
        stamp = { ...stamp, x: point.x, y: point.y }
        optionsRef.current.onLiveStamp({ ...stamp })
        return
      }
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
      if (stamp) {
        const done = { ...stamp }
        stamp = null
        optionsRef.current.onActive(false)
        optionsRef.current.onLiveStamp(null)
        optionsRef.current.onStamp(done)
        shine(event)
        return
      }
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
