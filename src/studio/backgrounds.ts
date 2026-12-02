import { mulberry32 } from './random.ts'
import type { WorldId } from './types.ts'

type Ctx = CanvasRenderingContext2D

function hill(ctx: Ctx, w: number, h: number, y: number, peak: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, h)
  ctx.lineTo(0, h * y)
  ctx.quadraticCurveTo(w * 0.45, h * peak, w, h * (y + 0.04))
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()
}

function sun(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function stars(ctx: Ctx, w: number, h: number, count: number, seed: number, maxR: number) {
  const rand = mulberry32(seed)
  for (let i = 0; i < count; i++) {
    const x = rand() * w
    const y = rand() * h * 0.7
    const r = 0.7 + rand() * maxR
    ctx.globalAlpha = 0.55 + rand() * 0.45
    ctx.fillStyle = rand() > 0.82 ? '#fff3c4' : '#f7fbff'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function paintSunset(ctx: Ctx, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#3c2a62')
  sky.addColorStop(0.45, '#e36a4a')
  sky.addColorStop(1, '#f6c56e')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  sun(ctx, w * 0.72, h * 0.42, Math.min(w, h) * 0.11, '#ffe7a3')
  hill(ctx, w, h, 0.72, 0.58, '#c4624a')
  hill(ctx, w, h, 0.84, 0.7, '#2f5d45')
}

function paintOcean(ctx: Ctx, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62)
  sky.addColorStop(0, '#8fd4f5')
  sky.addColorStop(1, '#f4fbff')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h * 0.62)
  sun(ctx, w * 0.28, h * 0.28, Math.min(w, h) * 0.08, '#fff4c2')
  const sea = ctx.createLinearGradient(0, h * 0.55, 0, h)
  sea.addColorStop(0, '#1f8ea0')
  sea.addColorStop(1, '#0d3f52')
  ctx.fillStyle = sea
  ctx.fillRect(0, h * 0.55, w, h * 0.45)
  ctx.strokeStyle = 'rgba(190, 244, 245, 0.75)'
  ctx.lineWidth = Math.max(3, h * 0.012)
  ctx.lineCap = 'round'
  for (let i = 0; i < 3; i++) {
    const y = h * (0.64 + i * 0.09)
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.quadraticCurveTo(w * 0.25, y - h * 0.03, w * 0.5, y)
    ctx.quadraticCurveTo(w * 0.75, y + h * 0.03, w, y)
    ctx.stroke()
  }
}

function flower(ctx: Ctx, x: number, y: number, r: number, petal: string) {
  ctx.strokeStyle = '#2f6b32'
  ctx.lineWidth = Math.max(2, r * 0.28)
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y + r * 2.4)
  ctx.stroke()
  ctx.fillStyle = petal
  for (let i = 0; i < 5; i++) {
    const angle = (Math.PI * 2 * i) / 5
    ctx.beginPath()
    ctx.arc(x + Math.cos(angle) * r * 0.7, y + Math.sin(angle) * r * 0.7, r * 0.55, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#f5c518'
  ctx.beginPath()
  ctx.arc(x, y, r * 0.38, 0, Math.PI * 2)
  ctx.fill()
}

function paintMeadow(ctx: Ctx, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#79c4f2')
  sky.addColorStop(0.55, '#e7f7ff')
  sky.addColorStop(1, '#3f9a45')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  sun(ctx, w * 0.78, h * 0.22, Math.min(w, h) * 0.08, '#fff1b0')
  hill(ctx, w, h, 0.68, 0.52, '#67b85a')
  hill(ctx, w, h, 0.8, 0.66, '#2f8a3e')
  const r = Math.min(w, h) * 0.035
  flower(ctx, w * 0.22, h * 0.72, r, '#ef5b9c')
  flower(ctx, w * 0.48, h * 0.66, r * 1.15, '#f08a24')
  flower(ctx, w * 0.7, h * 0.74, r, '#7a45d6')
}

function paintNight(ctx: Ctx, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#101b36')
  sky.addColorStop(1, '#243e68')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  stars(ctx, w, h, 48, 11, Math.max(1.4, w * 0.004))
  const r = Math.min(w, h) * 0.09
  const cx = w * 0.78
  const cy = h * 0.24
  ctx.fillStyle = '#f6efd2'
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a3158'
  ctx.beginPath()
  ctx.arc(cx + r * 0.42, cy - r * 0.12, r * 0.78, 0, Math.PI * 2)
  ctx.fill()
  hill(ctx, w, h, 0.82, 0.7, '#152416')
}

function paintSpace(ctx: Ctx, w: number, h: number) {
  ctx.fillStyle = '#070b16'
  ctx.fillRect(0, 0, w, h)
  stars(ctx, w, h, 70, 21, Math.max(1.2, w * 0.0035))
  const cx = w * 0.42
  const cy = h * 0.48
  const r = Math.min(w, h) * 0.16
  const planet = ctx.createLinearGradient(cx - r, cy, cx + r, cy)
  planet.addColorStop(0, '#d26a4a')
  planet.addColorStop(0.55, '#f2c14e')
  planet.addColorStop(1, '#6a4ad2')
  ctx.fillStyle = planet
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-0.35)
  ctx.strokeStyle = 'rgba(242, 211, 138, 0.9)'
  ctx.lineWidth = Math.max(4, r * 0.12)
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 1.85, r * 0.42, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function paintPaper(ctx: Ctx, w: number, h: number) {
  ctx.fillStyle = '#fff8ee'
  ctx.fillRect(0, 0, w, h)
  const wash = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.72)
  wash.addColorStop(0, 'rgba(255, 248, 238, 0)')
  wash.addColorStop(1, 'rgba(214, 186, 150, 0.45)')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, w, h)
}

export function paintWorld(ctx: Ctx, world: WorldId, w: number, h: number) {
  switch (world) {
    case 'sunset':
      paintSunset(ctx, w, h)
      break
    case 'ocean':
      paintOcean(ctx, w, h)
      break
    case 'meadow':
      paintMeadow(ctx, w, h)
      break
    case 'night':
      paintNight(ctx, w, h)
      break
    case 'space':
      paintSpace(ctx, w, h)
      break
    case 'paper':
      paintPaper(ctx, w, h)
      break
  }
}
