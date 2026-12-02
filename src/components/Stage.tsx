import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { fold } from '../studio/history.ts'
import { HUNTERS, STICKERS } from '../studio/palette.ts'
import { paintBackdrop, paintHolo, paintStroke, prepareCanvas } from '../studio/paint.ts'
import { clamp, mulberry32 } from '../studio/random.ts'
import { paintStamp } from '../studio/stickers.ts'
import { useDrawingPointer } from '../studio/useDrawingPointer.ts'
import type { Action, DrawTool, Magic, Point, StageHandle, Stamp, Stroke } from '../studio/types.ts'
import { Cheer } from './Cheer.tsx'

type Star = { x: number; y: number; r: number; phase: number; speed: number }

type StageProps = {
  ref?: Ref<StageHandle>
  actions: Action[]
  live: Stroke | null
  liveStamp: Stamp | null
  tool: DrawTool
  magic: Magic
  banner: string | null
  cheer: string | null
  color: string
  brushSize: number
  eraser: boolean
  onLive: (stroke: Stroke | null) => void
  onStroke: (stroke: Stroke) => void
  onLiveStamp: (stamp: Stamp | null) => void
  onStamp: (stamp: Stamp) => void
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return reduced
}

function makeStars(): Star[] {
  const rand = mulberry32(42)
  return Array.from({ length: 36 }, () => ({
    x: rand(),
    y: rand(),
    r: 4 + rand() * 9,
    phase: rand() * Math.PI * 2,
    speed: 1.2 + rand() * 2.4,
  }))
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.lineTo(x + r * 0.28, y - r * 0.28)
  ctx.lineTo(x + r, y)
  ctx.lineTo(x + r * 0.28, y + r * 0.28)
  ctx.lineTo(x, y + r)
  ctx.lineTo(x - r * 0.28, y + r * 0.28)
  ctx.lineTo(x - r, y)
  ctx.lineTo(x - r * 0.28, y - r * 0.28)
  ctx.closePath()
  ctx.fill()
}

export function Stage({
  ref,
  actions,
  live,
  liveStamp,
  tool,
  magic,
  banner,
  cheer,
  color,
  brushSize,
  eraser,
  onLive,
  onStroke,
  onLiveStamp,
  onStamp,
}: StageProps) {
  const stackRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef<HTMLCanvasElement>(null)
  const sparkRef = useRef<HTMLCanvasElement>(null)
  const shineRef = useRef({ x: 0.32, y: 0.38 })
  const touching = useRef(false)
  const tiltHandler = useRef<((event: DeviceOrientationEvent) => void) | null>(null)
  const magicRef = useRef(magic)
  const reduced = useReducedMotion()
  const reducedRef = useRef(reduced)
  const styleRef = useRef({ color, size: brushSize, erase: eraser })
  const toolRef = useRef(tool)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useEffect(() => {
    magicRef.current = magic
    reducedRef.current = reduced
    styleRef.current = { color, size: brushSize, erase: eraser }
    toolRef.current = tool
  }, [brushSize, color, eraser, magic, reduced, tool])

  const applyShine = (xPercent: number, yPercent: number) => {
    const el = stackRef.current
    if (!el) return
    const x = clamp(xPercent, 0, 100)
    const y = clamp(yPercent, 0, 100)
    el.style.setProperty('--hx', `${x}%`)
    el.style.setProperty('--hy', `${y}%`)
    shineRef.current = { x: x / 100, y: y / 100 }
  }

  useImperativeHandle(ref, () => ({
    async toBlob() {
      const bg = bgRef.current
      const draw = drawRef.current
      if (!bg || !draw || bg.width === 0 || bg.height === 0) return null
      const out = document.createElement('canvas')
      out.width = bg.width
      out.height = bg.height
      const ctx = out.getContext('2d')
      if (!ctx) return null
      const currentMagic = magicRef.current
      if (currentMagic === 'rainbow') {
        ctx.filter = reducedRef.current
          ? 'hue-rotate(70deg) saturate(1.3)'
          : 'hue-rotate(48deg) saturate(1.4)'
      }
      ctx.drawImage(bg, 0, 0)
      if (currentMagic === 'glow') {
        ctx.filter =
          'drop-shadow(0 0 8px rgba(255, 220, 150, 0.95)) drop-shadow(0 0 18px rgba(255, 150, 40, 0.75))'
      }
      ctx.drawImage(draw, 0, 0)
      ctx.filter = 'none'
      if (currentMagic === 'hologram') {
        paintHolo(ctx, out.width, out.height, shineRef.current.x, shineRef.current.y)
      }
      if (currentMagic === 'sparkle' && sparkRef.current && sparkRef.current.width > 0) {
        ctx.drawImage(sparkRef.current, 0, 0)
      }
      return await new Promise((resolve) => {
        out.toBlob((blob) => resolve(blob), 'image/png')
      })
    },
    listenForTilt() {
      if (tiltHandler.current) return
      const start = () => {
        if (tiltHandler.current) return
        const handler = (event: DeviceOrientationEvent) => {
          if (touching.current) return
          const x = clamp(((event.gamma ?? 0) + 40) / 80, 0, 1) * 100
          const y = clamp(((event.beta ?? 45) - 20) / 90, 0, 1) * 100
          applyShine(x, y)
        }
        tiltHandler.current = handler
        window.addEventListener('deviceorientation', handler)
      }
      const orientation = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<PermissionState>
      }
      if (typeof orientation.requestPermission === 'function') {
        void orientation.requestPermission()
          .then((result) => {
            if (result === 'granted') start()
          })
          .catch(() => {})
        return
      }
      start()
    },
  }))

  useEffect(() => {
    return () => {
      if (tiltHandler.current) window.removeEventListener('deviceorientation', tiltHandler.current)
    }
  }, [])

  useLayoutEffect(() => {
    const el = stackRef.current
    if (!el) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      const w = Math.round(rect.width)
      const h = Math.round(rect.height)
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const bg = bgRef.current
    const draw = drawRef.current
    if (!bg || !draw) return
    const bgPrep = prepareCanvas(bg)
    const drawPrep = prepareCanvas(draw)
    if (!bgPrep || !drawPrep) return
    paintBackdrop(bgPrep.ctx, fold(actions), bgPrep.width, bgPrep.height)
    drawPrep.ctx.clearRect(0, 0, drawPrep.width, drawPrep.height)
    for (const mark of fold(actions).picture) {
      if (mark.kind === 'stroke') paintStroke(drawPrep.ctx, mark.stroke)
      else paintStamp(drawPrep.ctx, mark.stamp)
    }
    if (live) paintStroke(drawPrep.ctx, live)
    if (liveStamp) paintStamp(drawPrep.ctx, liveStamp)
  }, [actions, live, liveStamp, box.w, box.h])

  useLayoutEffect(() => {
    if (magic !== 'sparkle') return
    const canvas = sparkRef.current
    if (!canvas) return
    const stars = makeStars()
    let raf = 0
    const draw = (time: number) => {
      const prep = prepareCanvas(canvas)
      if (!prep) return
      prep.ctx.clearRect(0, 0, prep.width, prep.height)
      for (const star of stars) {
        const wave = reduced
          ? 0.9
          : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.003 * star.speed + star.phase))
        prep.ctx.globalAlpha = wave
        prep.ctx.fillStyle = '#fff6d0'
        drawStar(prep.ctx, star.x * prep.width, star.y * prep.height, star.r)
      }
      prep.ctx.globalAlpha = 1
    }
    draw(0)
    if (!reduced) {
      const loop = (time: number) => {
        draw(time)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }
    return () => cancelAnimationFrame(raf)
  }, [magic, reduced, box.w, box.h])

  useDrawingPointer(stackRef, {
    getStyle: () => styleRef.current,
    getTool: () => toolRef.current,
    onLive,
    onStroke,
    onLiveStamp,
    onStamp,
    onActive: (active) => {
      touching.current = active
    },
    onShine: (point: Point) => {
      const el = stackRef.current
      if (!el || el.clientWidth < 1 || el.clientHeight < 1) return
      applyShine((point.x / el.clientWidth) * 100, (point.y / el.clientHeight) * 100)
    },
  })

  return (
    <div
      ref={stackRef}
      className="stack"
      role="region"
      aria-label={
        tool === 'draw' || tool === 'idle'
          ? 'Drawing paper'
          : `Tap to place ${[...HUNTERS, ...STICKERS].find((item) => item.id === tool)?.label ?? 'a sticker'}`
      }
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className={magic === 'rainbow' ? 'art is-rainbow' : 'art'}>
        <canvas ref={bgRef} aria-hidden="true" />
        <canvas ref={drawRef} className={magic === 'glow' ? 'glow' : undefined} aria-hidden="true" />
      </div>
      {magic === 'hologram' ? (
        <>
          <div className="foil" aria-hidden="true" />
          <div className="foil-glint" aria-hidden="true" />
        </>
      ) : null}
      {magic === 'sparkle' ? <canvas ref={sparkRef} className="spark" aria-hidden="true" /> : null}
      <p className={banner ? 'banner' : 'banner is-hidden'} role="status">
        {banner ?? ''}
      </p>
      <Cheer message={cheer} />
    </div>
  )
}
