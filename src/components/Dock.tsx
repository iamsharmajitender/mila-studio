import { useEffect, useRef, type KeyboardEvent } from 'react'
import { paintWorld } from '../studio/backgrounds.ts'
import { COLORS, HUNTERS, MAGIC_CHOICES, MAGIC_NOTES, STICKERS, WORLD_CHOICES } from '../studio/palette.ts'
import { paintStamp } from '../studio/stickers.ts'
import type { BrushId, Magic, StickerId, StudioTab, WorldId } from '../studio/types.ts'

const TABS: StudioTab[] = ['paint', 'world', 'magic', 'stickers']

const TAB_LABEL: Record<StudioTab, string> = {
  paint: 'Paint',
  world: 'World',
  magic: 'Magic',
  stickers: 'Stickers',
}

type DockProps = {
  tab: StudioTab
  color: string
  colorLabel: string
  brushId: BrushId
  eraser: boolean
  world: WorldId | null
  magic: Magic
  sticker: StickerId | null
  onTab: (tab: StudioTab) => void
  onColor: (color: string) => void
  onBrush: (brush: BrushId) => void
  onEraser: () => void
  onFill: () => void
  onWorld: (world: WorldId) => void
  onMagic: (magic: Magic) => void
  onSticker: (sticker: StickerId) => void
}

export function Dock({
  tab,
  color,
  colorLabel,
  brushId,
  eraser,
  world,
  magic,
  sticker,
  onTab,
  onColor,
  onBrush,
  onEraser,
  onFill,
  onWorld,
  onMagic,
  onSticker,
}: DockProps) {
  const tabRefs = useRef<Partial<Record<StudioTab, HTMLButtonElement | null>>>({})

  function onTabKey(event: KeyboardEvent, current: StudioTab) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const index = TABS.indexOf(current)
    const next = event.key === 'ArrowRight' ? (index + 1) % TABS.length : (index - 1 + TABS.length) % TABS.length
    const id = TABS[next]
    onTab(id)
    tabRefs.current[id]?.focus()
  }

  return (
    <section className="dock" aria-label="Tools">
      <div className="tabs" role="tablist" aria-label="Tool groups">
        {TABS.map((id) => (
          <button
            key={id}
            ref={(node) => {
              tabRefs.current[id] = node
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`panel-${id}`}
            aria-selected={tab === id}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => onTab(id)}
            onKeyDown={(event) => onTabKey(event, id)}
          >
            {TAB_LABEL[id]}
          </button>
        ))}
      </div>

      {tab === 'paint' ? (
        <div className="panel" role="tabpanel" id="panel-paint" aria-labelledby="tab-paint">
          <div className="colors">
            {COLORS.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                className="swatch"
                style={{ background: swatch.value }}
                aria-label={swatch.label}
                aria-pressed={!eraser && color === swatch.value}
                onClick={() => onColor(swatch.value)}
              />
            ))}
          </div>
          <div className="tool-row">
            <div className="sizes" role="group" aria-label="Brush size">
              <SizeButton id="s" label="Thin brush" selected={brushId === 's'} onBrush={onBrush} dot={10} />
              <SizeButton id="m" label="Medium brush" selected={brushId === 'm'} onBrush={onBrush} dot={18} />
              <SizeButton id="l" label="Big brush" selected={brushId === 'l'} onBrush={onBrush} dot={28} />
            </div>
            <button type="button" className="tool" aria-pressed={eraser} onClick={onEraser}>
              Eraser
            </button>
            <button type="button" className="fill-btn" onClick={onFill} aria-label={`Fill the sky with ${colorLabel}`}>
              <span className="pip" style={{ background: color }} aria-hidden="true" />
              Fill the sky
            </button>
          </div>
        </div>
      ) : null}

      {tab === 'world' ? (
        <div className="panel" role="tabpanel" id="panel-world" aria-labelledby="tab-world">
          <p className="panel-note">Your drawing stays when the sky changes.</p>
          <div className="world-grid">
            {WORLD_CHOICES.map((choice) => (
              <WorldButton
                key={choice.id}
                id={choice.id}
                label={choice.label}
                selected={world === choice.id}
                onWorld={onWorld}
              />
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'magic' ? (
        <div className="panel" role="tabpanel" id="panel-magic" aria-labelledby="tab-magic">
          <div className="magic-grid">
            {MAGIC_CHOICES.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className="magic-card"
                aria-pressed={magic === choice.id}
                onClick={() => onMagic(choice.id)}
              >
                <span className={`magic-swatch magic-${choice.id}`} aria-hidden="true" />
                <span>{choice.label}</span>
              </button>
            ))}
          </div>
          <p className="panel-note">{MAGIC_NOTES[magic]}</p>
        </div>
      ) : null}

      {tab === 'stickers' ? (
        <div className="panel" role="tabpanel" id="panel-stickers" aria-labelledby="tab-stickers">
          <p className="row-label">Hunters</p>
          <div className="sticker-row">
            {HUNTERS.map((choice) => (
              <StickerButton
                key={choice.id}
                id={choice.id}
                label={choice.label}
                selected={sticker === choice.id}
                onSticker={onSticker}
              />
            ))}
          </div>
          <p className="row-label">Shapes</p>
          <div className="sticker-row">
            {STICKERS.map((choice) => (
              <StickerButton
                key={choice.id}
                id={choice.id}
                label={choice.label}
                selected={sticker === choice.id}
                onSticker={onSticker}
              />
            ))}
          </div>
          <p className="panel-note">
            {sticker
              ? HUNTERS.some((hunter) => hunter.id === sticker)
                ? 'Tap your picture. Switch to Paint to draw on top.'
                : 'Tap your picture to stick it on.'
              : 'Tap a sticker, then tap your picture.'}
          </p>
        </div>
      ) : null}
    </section>
  )
}

function SizeButton({
  id,
  label,
  selected,
  dot,
  onBrush,
}: {
  id: BrushId
  label: string
  selected: boolean
  dot: number
  onBrush: (brush: BrushId) => void
}) {
  return (
    <button type="button" className="size" aria-label={label} aria-pressed={selected} onClick={() => onBrush(id)}>
      <i style={{ width: dot, height: dot }} />
    </button>
  )
}

function StickerButton({
  id,
  label,
  selected,
  onSticker,
}: {
  id: StickerId
  label: string
  selected: boolean
  onSticker: (sticker: StickerId) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    paintStamp(ctx, { id, x: canvas.width / 2, y: canvas.height / 2 + 4, size: 86 })
  }, [id])

  return (
    <button type="button" className="sticker" aria-label={label} aria-pressed={selected} onClick={() => onSticker(id)}>
      <canvas ref={canvasRef} width={120} height={96} aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}

function WorldButton({
  id,
  label,
  selected,
  onWorld,
}: {
  id: WorldId
  label: string
  selected: boolean
  onWorld: (world: WorldId) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    paintWorld(ctx, id, canvas.width, canvas.height)
  }, [id])

  return (
    <button type="button" className="world" aria-pressed={selected} onClick={() => onWorld(id)}>
      <canvas ref={canvasRef} width={320} height={180} aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}
