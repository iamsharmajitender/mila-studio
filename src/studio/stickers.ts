import type { Stamp, StickerId } from './types.ts'

type Ctx = CanvasRenderingContext2D

function fillShape(ctx: Ctx, fill: string, line: string, width: number) {
  ctx.fillStyle = fill
  ctx.strokeStyle = line
  ctx.lineWidth = width
  ctx.lineJoin = 'round'
  ctx.fill()
  ctx.stroke()
}

function paintStar(ctx: Ctx, x: number, y: number, size: number) {
  const r = size * 0.46
  ctx.beginPath()
  for (let i = 0; i < 5; i++) {
    const outer = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const inner = outer + Math.PI / 5
    const ox = x + Math.cos(outer) * r
    const oy = y + Math.sin(outer) * r
    const ix = x + Math.cos(inner) * r * 0.42
    const iy = y + Math.sin(inner) * r * 0.42
    if (i === 0) ctx.moveTo(ox, oy)
    else ctx.lineTo(ox, oy)
    ctx.lineTo(ix, iy)
  }
  ctx.closePath()
  fillShape(ctx, '#f5c518', '#c48412', Math.max(2, size * 0.045))
}

function paintHeart(ctx: Ctx, x: number, y: number, size: number) {
  const s = size * 0.48
  ctx.beginPath()
  ctx.moveTo(x, y + s * 0.78)
  ctx.bezierCurveTo(x - s * 1.2, y + s * 0.12, x - s * 0.82, y - s * 0.95, x, y - s * 0.18)
  ctx.bezierCurveTo(x + s * 0.82, y - s * 0.95, x + s * 1.2, y + s * 0.12, x, y + s * 0.78)
  ctx.closePath()
  fillShape(ctx, '#ef5b9c', '#c43b78', Math.max(2, size * 0.045))
}

function paintSun(ctx: Ctx, x: number, y: number, size: number) {
  const r = size * 0.2
  ctx.strokeStyle = '#e09a14'
  ctx.lineWidth = Math.max(3, size * 0.065)
  ctx.lineCap = 'round'
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5
    ctx.beginPath()
    ctx.moveTo(x + Math.cos(angle) * r * 1.55, y + Math.sin(angle) * r * 1.55)
    ctx.lineTo(x + Math.cos(angle) * r * 2.25, y + Math.sin(angle) * r * 2.25)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  fillShape(ctx, '#ffe38a', '#e09a14', Math.max(2, size * 0.04))
}

function paintFlower(ctx: Ctx, x: number, y: number, size: number) {
  const r = size * 0.15
  ctx.strokeStyle = '#2f6b32'
  ctx.lineWidth = Math.max(3, size * 0.055)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x, y + r * 0.3)
  ctx.lineTo(x, y + size * 0.4)
  ctx.stroke()
  ctx.fillStyle = '#3f9a45'
  ctx.beginPath()
  ctx.ellipse(x + size * 0.13, y + size * 0.2, size * 0.11, size * 0.06, -0.7, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2
    ctx.beginPath()
    ctx.ellipse(
      x + Math.cos(angle) * r * 1.45,
      y + Math.sin(angle) * r * 1.45,
      r * 0.78,
      r * 0.5,
      angle,
      0,
      Math.PI * 2,
    )
    ctx.fillStyle = i % 2 === 0 ? '#ef5b9c' : '#f08a24'
    ctx.fill()
  }
  ctx.beginPath()
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2)
  fillShape(ctx, '#f5c518', '#e09a14', Math.max(2, size * 0.03))
}

function paintMoon(ctx: Ctx, x: number, y: number, size: number) {
  const r = size * 0.36
  ctx.beginPath()
  ctx.arc(x - r * 0.08, y, r, Math.PI * 0.5, Math.PI * 1.5)
  ctx.arc(x + r * 0.18, y, r * 0.72, Math.PI * 1.5, Math.PI * 0.5, true)
  ctx.closePath()
  fillShape(ctx, '#f6e7a8', '#d7b15a', Math.max(2, size * 0.04))
}

function wing(
  ctx: Ctx,
  x: number,
  y: number,
  rw: number,
  rh: number,
  rot: number,
  color: string,
  line: number,
) {
  ctx.beginPath()
  ctx.ellipse(x, y, rw, rh, rot, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.strokeStyle = 'rgba(42, 36, 32, 0.28)'
  ctx.lineWidth = line
  ctx.stroke()
}

function paintButterfly(ctx: Ctx, x: number, y: number, size: number) {
  const w = size * 0.26
  const h = size * 0.18
  const line = Math.max(2, size * 0.03)
  wing(ctx, x - w * 0.95, y - h * 0.55, w, h, -0.45, '#7a45d6', line)
  wing(ctx, x + w * 0.95, y - h * 0.55, w, h, 0.45, '#7a45d6', line)
  wing(ctx, x - w * 0.72, y + h * 0.75, w * 0.7, h * 0.68, 0.4, '#ef5b9c', line)
  wing(ctx, x + w * 0.72, y + h * 0.75, w * 0.7, h * 0.68, -0.4, '#ef5b9c', line)
  ctx.beginPath()
  ctx.ellipse(x, y, size * 0.045, size * 0.22, 0, 0, Math.PI * 2)
  fillShape(ctx, '#2a2420', '#2a2420', 1)
  ctx.strokeStyle = '#2a2420'
  ctx.lineWidth = line
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x - size * 0.01, y - size * 0.16)
  ctx.quadraticCurveTo(x - size * 0.12, y - size * 0.32, x - size * 0.16, y - size * 0.38)
  ctx.moveTo(x + size * 0.01, y - size * 0.16)
  ctx.quadraticCurveTo(x + size * 0.12, y - size * 0.32, x + size * 0.16, y - size * 0.38)
  ctx.stroke()
  ctx.fillStyle = '#2a2420'
  ctx.beginPath()
  ctx.arc(x - size * 0.16, y - size * 0.38, size * 0.028, 0, Math.PI * 2)
  ctx.arc(x + size * 0.16, y - size * 0.38, size * 0.028, 0, Math.PI * 2)
  ctx.fill()
}

const PAINTERS: Record<StickerId, (ctx: Ctx, x: number, y: number, size: number) => void> = {
  star: paintStar,
  heart: paintHeart,
  sun: paintSun,
  flower: paintFlower,
  moon: paintMoon,
  butterfly: paintButterfly,
}

export function paintStamp(ctx: Ctx, stamp: Stamp) {
  ctx.save()
  PAINTERS[stamp.id](ctx, stamp.x, stamp.y, stamp.size)
  ctx.restore()
}
