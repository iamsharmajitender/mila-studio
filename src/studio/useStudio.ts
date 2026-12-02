import { useMemo, useRef, useState } from 'react'
import { savePicture } from './gallery.ts'
import { fold } from './history.ts'
import { BRUSHES, HINT } from './palette.ts'
import type { Action, BrushId, Magic, StageHandle, Stroke, StudioTab, WorldId } from './types.ts'

const HINT_KEY = 'mila-studio-drew'

function readHint() {
  try {
    return localStorage.getItem(HINT_KEY) !== '1'
  } catch {
    return true
  }
}

export function useStudio() {
  const stageRef = useRef<StageHandle>(null)
  const [actions, setActions] = useState<Action[]>([])
  const [live, setLive] = useState<Stroke | null>(null)
  const [color, setColor] = useState('#e23b3b')
  const [brushId, setBrushId] = useState<BrushId>('m')
  const [eraser, setEraser] = useState(false)
  const [magic, setMagic] = useState<Magic>('off')
  const [tab, setTab] = useState<StudioTab>('paint')
  const [dirty, setDirty] = useState(false)
  const [savedClean, setSavedClean] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [hint, setHint] = useState(readHint)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const saving = useRef(false)
  const toastTimer = useRef<number | null>(null)

  const folded = useMemo(() => fold(actions), [actions])
  const brush = BRUSHES.find((item) => item.id === brushId) ?? BRUSHES[1]

  function showToast(message: string) {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }

  function markDirty() {
    setDirty(true)
    setSavedClean(false)
  }

  function push(action: Action) {
    setActions((prev) => [...prev, action])
    markDirty()
  }

  function dismissHint() {
    setHint(false)
    try {
      localStorage.setItem(HINT_KEY, '1')
    } catch {
      // Private mode can block storage. The hint can return next visit.
    }
  }

  function commitStroke(stroke: Stroke) {
    setLive(null)
    if (stroke.points.length === 0) return
    push({ type: 'stroke', stroke })
    dismissHint()
  }

  function chooseColor(next: string) {
    setColor(next)
    setEraser(false)
  }

  function chooseWorld(id: WorldId) {
    if (folded.world === id && folded.fill === null) return
    push({ type: 'scene', id })
  }

  function fillSky() {
    if (folded.fill === color) return
    push({ type: 'fill', color })
  }

  function chooseMagic(next: Magic) {
    if (next === 'hologram') stageRef.current?.listenForTilt()
    if (next === magic) return
    setMagic(next)
    markDirty()
  }

  function undo() {
    if (actions.length === 0) return
    const nextLength = actions.length - 1
    setActions(actions.slice(0, -1))
    setSavedClean(false)
    setDirty(nextLength > 0 || savedClean)
  }

  function reset() {
    setActions([])
    setLive(null)
    setDirty(false)
    setSavedClean(false)
    setEraser(false)
    setMagic('off')
    setTab('paint')
    setConfirmOpen(false)
  }

  function askNew() {
    if (dirty) setConfirmOpen(true)
    else reset()
  }

  async function keep() {
    if (saving.current) return false
    if (!dirty && savedClean) {
      showToast('Already in your pictures')
      return false
    }
    const blob = await stageRef.current?.toBlob()
    if (!blob) {
      showToast('Could not save that picture')
      return false
    }
    saving.current = true
    setIsSaving(true)
    try {
      await savePicture(blob)
      setDirty(false)
      setSavedClean(true)
      showToast('Saved in your pictures')
      return true
    } catch {
      showToast('Could not save on this tablet')
      return false
    } finally {
      saving.current = false
      setIsSaving(false)
    }
  }

  async function confirmSave() {
    const saved = await keep()
    if (!saved) return
    reset()
  }

  const banner = toast ?? (hint ? HINT : null)

  return {
    stageRef,
    actions,
    live,
    setLive,
    color,
    brushId,
    brushSize: brush.size,
    eraser,
    magic,
    tab,
    folded,
    confirmOpen,
    galleryOpen,
    isSaving,
    banner,
    canUndo: actions.length > 0,
    setTab,
    chooseColor,
    setBrushId,
    setEraser,
    chooseWorld,
    fillSky,
    chooseMagic,
    undo,
    askNew,
    keep,
    confirmSave,
    discard: reset,
    keepDrawing: () => setConfirmOpen(false),
    openGallery: () => setGalleryOpen(true),
    closeGallery: () => setGalleryOpen(false),
    commitStroke,
  }
}
