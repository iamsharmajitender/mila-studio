import { paintWorld } from './backgrounds.ts'
import type { Folded, Stroke } from './types.ts'

function hexToRgb(hex: string): [number, number, number] {
  const n = hex.replace('#', '')
  return [
    Number.parseInt(n.slice(0, 2), 16),
    Number.parseInt(n.slice(2, 4), 16),
    Number.parseInt(n.slice(4, 6), 16),
  ]
}

function mixHex(a: string, b: string, t: number) {
  const pa = hexToRgb(a)
  const pb = hexToRgb(b)
  const mixed = pa.map((channel, i) => Math.round(channel + (pb[i] - channel) * t))
  return `rgb(${mixed[0]} ${mixed[1]} ${mixed[2]})`
}

export function paintFill(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, mixHex(color, '#ffffff', 0.32))
  sky.addColorStop(1, color)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
}

export function paintStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const { points, color, size, erase } = stroke
  if (points.length === 0) return
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = size
  if (erase) {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.strokeStyle = 'rgba(0, 0, 0, 1)'
    ctx.fillStyle = 'rgba(0, 0, 0, 1)'
  } else {
    ctx.strokeStyle = color
    ctx.fillStyle = color
  }
  if (points.length === 1) {
    const [point] = points
    ctx.beginPath()
    ctx.arc(point.x, point.y, size / 2, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y)
    }
    ctx.stroke()
  }
  ctx.restore()
}

export function paintBackdrop(
  ctx: CanvasRenderingContext2D,
  folded: Folded,
  w: number,
  h: number,
) {
  ctx.clearRect(0, 0, w, h)
  if (folded.fill) paintFill(ctx, w, h, folded.fill)
  else paintWorld(ctx, folded.world, w, h)
}

export function paintHolo(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  hx: number,
  hy: number,
) {
  ctx.save()
  ctx.globalCompositeOperation = 'hard-light'
  ctx.globalAlpha = 0.78
  const foil = ctx.createLinearGradient(hx * w - w * 0.4, 0, hx * w + w * 0.8, h)
  foil.addColorStop(0, 'rgba(255, 0, 90, 0)')
  foil.addColorStop(0.14, 'rgba(255, 40, 120, 0.95)')
  foil.addColorStop(0.28, 'rgba(255, 210, 40, 0.95)')
  foil.addColorStop(0.44, 'rgba(40, 255, 190, 0.95)')
  foil.addColorStop(0.6, 'rgba(70, 110, 255, 0.95)')
  foil.addColorStop(0.76, 'rgba(210, 60, 255, 0.95)')
  foil.addColorStop(0.92, 'rgba(255, 0, 90, 0)')
  ctx.fillStyle = foil
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'screen'
  const cx = hx * w
  const cy = hy * h
  const glint = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.42)
  glint.addColorStop(0, 'rgba(255, 255, 255, 0.8)')
  glint.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = glint
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

export function prepareCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect()
  const width = rect.width
  const height = rect.height
  if (width < 1 || height < 1) return null
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const bitmapWidth = Math.max(1, Math.round(width * dpr))
  const bitmapHeight = Math.max(1, Math.round(height * dpr))
  if (canvas.width !== bitmapWidth || canvas.height !== bitmapHeight) {
    canvas.width = bitmapWidth
    canvas.height = bitmapHeight
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { ctx, width, height }
}
