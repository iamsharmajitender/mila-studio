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

type Hairdo = 'braid' | 'long' | 'buns'

function paintFace(ctx: Ctx, x: number, y: number, size: number) {
  const eye = Math.max(2, size * 0.042)
  ctx.fillStyle = '#2a2420'
  ctx.beginPath()
  ctx.arc(x - size * 0.065, y + size * 0.01, eye, 0, Math.PI * 2)
  ctx.arc(x + size * 0.065, y + size * 0.01, eye, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fffdf8'
  ctx.beginPath()
  ctx.arc(x - size * 0.052, y, eye * 0.35, 0, Math.PI * 2)
  ctx.arc(x + size * 0.078, y, eye * 0.35, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#c46b78'
  ctx.lineWidth = Math.max(1.5, size * 0.03)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(x, y + size * 0.07, size * 0.04, 0.15 * Math.PI, 0.85 * Math.PI)
  ctx.stroke()
}

function paintIdol(
  ctx: Ctx,
  x: number,
  y: number,
  size: number,
  look: { hair: string; hairLine: string; top: string; topLine: string; legs: string; hairdo: Hairdo },
) {
  const line = Math.max(2, size * 0.035)
  const headY = y - size * 0.08
  const hr = size * 0.18

  ctx.beginPath()
  ctx.roundRect(x - size * 0.15, headY + hr * 0.45, size * 0.3, size * 0.32, size * 0.08)
  fillShape(ctx, look.top, look.topLine, line)

  ctx.fillStyle = look.legs
  ctx.beginPath()
  ctx.roundRect(x - size * 0.11, y + size * 0.26, size * 0.08, size * 0.14, size * 0.03)
  ctx.roundRect(x + size * 0.03, y + size * 0.26, size * 0.08, size * 0.14, size * 0.03)
  ctx.fill()

  ctx.beginPath()
  ctx.arc(x, headY, hr, 0, Math.PI * 2)
  fillShape(ctx, '#f6d2b5', '#e0b394', line * 0.75)

  ctx.fillStyle = look.hair
  ctx.beginPath()
  ctx.arc(x, headY - hr * 0.08, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95)
  ctx.fill()

  if (look.hairdo === 'buns') {
    ctx.beginPath()
    ctx.arc(x - hr * 0.95, headY - hr * 0.7, hr * 0.42, 0, Math.PI * 2)
    ctx.arc(x + hr * 0.95, headY - hr * 0.7, hr * 0.42, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = look.hairLine
    ctx.lineWidth = line * 0.65
    ctx.stroke()
  }

  if (look.hairdo === 'long') {
    ctx.fillStyle = look.hair
    ctx.beginPath()
    ctx.ellipse(x - size * 0.17, headY + size * 0.16, size * 0.055, size * 0.24, 0.08, 0, Math.PI * 2)
    ctx.ellipse(x + size * 0.17, headY + size * 0.16, size * 0.055, size * 0.24, -0.08, 0, Math.PI * 2)
    ctx.fill()
  }

  if (look.hairdo === 'braid') {
    ctx.fillStyle = look.hair
    ctx.beginPath()
    ctx.arc(x + size * 0.16, headY + size * 0.02, size * 0.045, 0, Math.PI * 2)
    ctx.arc(x + size * 0.18, headY + size * 0.12, size * 0.05, 0, Math.PI * 2)
    ctx.arc(x + size * 0.2, headY + size * 0.23, size * 0.055, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = look.hairLine
    ctx.lineWidth = line * 0.55
    ctx.stroke()
  }

  paintFace(ctx, x, headY + size * 0.02, size)
}

function paintRumi(ctx: Ctx, x: number, y: number, size: number) {
  paintIdol(ctx, x, y, size, {
    hair: '#7a45d6',
    hairLine: '#5a2ea8',
    top: '#fffdf8',
    topLine: '#d9cbb8',
    legs: '#5a3d8f',
    hairdo: 'braid',
  })
  ctx.fillStyle = '#f5c518'
  ctx.beginPath()
  ctx.arc(x, y + size * 0.16, size * 0.032, 0, Math.PI * 2)
  ctx.fill()
}

function paintMira(ctx: Ctx, x: number, y: number, size: number) {
  paintIdol(ctx, x, y, size, {
    hair: '#e07a62',
    hairLine: '#c45a48',
    top: '#2a2420',
    topLine: '#1c1816',
    legs: '#2a2420',
    hairdo: 'long',
  })
}

function paintZoey(ctx: Ctx, x: number, y: number, size: number) {
  paintIdol(ctx, x, y, size, {
    hair: '#1c2430',
    hairLine: '#10151e',
    top: '#f5c518',
    topLine: '#c48412',
    legs: '#2f6fed',
    hairdo: 'buns',
  })
}

function paintDerpy(ctx: Ctx, x: number, y: number, size: number) {
  const line = Math.max(2, size * 0.035)
  const blue = '#7eb6e6'
  const edge = '#4f86b8'

  ctx.strokeStyle = blue
  ctx.lineWidth = size * 0.07
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x + size * 0.18, y + size * 0.08)
  ctx.quadraticCurveTo(x + size * 0.4, y, x + size * 0.32, y - size * 0.16)
  ctx.stroke()

  ctx.beginPath()
  ctx.ellipse(x, y + size * 0.12, size * 0.26, size * 0.18, 0, 0, Math.PI * 2)
  fillShape(ctx, blue, edge, line)

  ctx.fillStyle = blue
  for (const dx of [-0.15, -0.05, 0.06, 0.16]) {
    ctx.beginPath()
    ctx.ellipse(x + size * dx, y + size * 0.28, size * 0.04, size * 0.055, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.strokeStyle = '#6a5ac4'
  ctx.lineWidth = Math.max(2, size * 0.03)
  ctx.beginPath()
  ctx.moveTo(x - size * 0.08, y + size * 0.08)
  ctx.quadraticCurveTo(x - size * 0.02, y + size * 0.16, x - size * 0.1, y + size * 0.2)
  ctx.moveTo(x + size * 0.06, y + size * 0.06)
  ctx.quadraticCurveTo(x + size * 0.12, y + size * 0.14, x + size * 0.04, y + size * 0.2)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(x - size * 0.02, y - size * 0.08, size * 0.22, 0, Math.PI * 2)
  fillShape(ctx, blue, edge, line)

  ctx.fillStyle = blue
  ctx.beginPath()
  ctx.moveTo(x - size * 0.16, y - size * 0.22)
  ctx.lineTo(x - size * 0.2, y - size * 0.4)
  ctx.lineTo(x - size * 0.05, y - size * 0.24)
  ctx.closePath()
  ctx.moveTo(x + size * 0.06, y - size * 0.26)
  ctx.lineTo(x + size * 0.12, y - size * 0.42)
  ctx.lineTo(x + size * 0.2, y - size * 0.2)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = '#6a5ac4'
  ctx.lineWidth = Math.max(2, size * 0.03)
  ctx.beginPath()
  ctx.moveTo(x - size * 0.08, y - size * 0.22)
  ctx.lineTo(x - size * 0.02, y - size * 0.12)
  ctx.moveTo(x + size * 0.02, y - size * 0.24)
  ctx.lineTo(x + size * 0.08, y - size * 0.12)
  ctx.stroke()

  const eye = (ex: number, ey: number, r: number) => {
    ctx.beginPath()
    ctx.arc(ex, ey, r, 0, Math.PI * 2)
    ctx.fillStyle = '#ffe38a'
    ctx.fill()
    ctx.strokeStyle = edge
    ctx.lineWidth = line * 0.55
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(ex + r * 0.12, ey + r * 0.08, r * 0.38, 0, Math.PI * 2)
    ctx.fillStyle = '#2a2420'
    ctx.fill()
  }
  eye(x - size * 0.09, y - size * 0.08, size * 0.065)
  eye(x + size * 0.07, y - size * 0.045, size * 0.08)

  ctx.fillStyle = '#ef8aa8'
  ctx.beginPath()
  ctx.arc(x, y + size * 0.04, size * 0.028, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#fffdf8'
  ctx.beginPath()
  ctx.moveTo(x + size * 0.015, y + size * 0.07)
  ctx.lineTo(x + size * 0.05, y + size * 0.07)
  ctx.lineTo(x + size * 0.032, y + size * 0.115)
  ctx.closePath()
  ctx.fill()
}

const PAINTERS: Record<StickerId, (ctx: Ctx, x: number, y: number, size: number) => void> = {
  rumi: paintRumi,
  mira: paintMira,
  zoey: paintZoey,
  derpy: paintDerpy,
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
