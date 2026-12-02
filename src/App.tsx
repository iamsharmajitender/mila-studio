import { ConfirmDialog } from './components/ConfirmDialog.tsx'
import { Dock } from './components/Dock.tsx'
import { GalleryDialog } from './components/GalleryDialog.tsx'
import { Stage } from './components/Stage.tsx'
import { COLORS } from './studio/palette.ts'
import { useStudio } from './studio/useStudio.ts'

export default function App() {
  const studio = useStudio()
  const colorLabel = COLORS.find((swatch) => swatch.value === studio.color)?.label ?? 'color'

  return (
    <div className="app">
      <header className="topbar">
        <h1>
          <span className="mark" aria-hidden="true" />
          Mila's Studio
        </h1>
        <div className="top-actions">
          <button type="button" className="bar-btn" onClick={studio.undo} disabled={!studio.canUndo}>
            Undo
          </button>
          <button type="button" className="bar-btn" onClick={studio.askNew}>
            New
          </button>
          <button type="button" className="bar-btn primary" onClick={() => void studio.keep()} disabled={studio.isSaving}>
            {studio.isSaving ? 'Saving…' : 'Keep'}
          </button>
          <button
            type="button"
            className="bar-btn"
            onClick={studio.openGallery}
            aria-haspopup="dialog"
            aria-expanded={studio.galleryOpen}
          >
            Pictures
          </button>
        </div>
      </header>
      <main className="stage-wrap">
        <Stage
          ref={studio.stageRef}
          actions={studio.actions}
          live={studio.live}
          magic={studio.magic}
          liveStamp={studio.liveStamp}
          tool={studio.tool}
          banner={studio.banner}
          cheer={studio.cheer}
          color={studio.color}
          brushSize={studio.brushSize}
          eraser={studio.eraser}
          onLive={studio.setLive}
          onStroke={studio.commitStroke}
          onLiveStamp={studio.setLiveStamp}
          onStamp={studio.placeStamp}
        />
      </main>
      <Dock
        tab={studio.tab}
        color={studio.color}
        colorLabel={colorLabel}
        brushId={studio.brushId}
        eraser={studio.eraser}
        world={studio.folded.fill ? null : studio.folded.world}
        magic={studio.magic}
        sticker={studio.sticker}
        onTab={studio.setTab}
        onColor={studio.chooseColor}
        onBrush={studio.setBrushId}
        onEraser={() => studio.setEraser((value) => !value)}
        onFill={studio.fillSky}
        onWorld={studio.chooseWorld}
        onMagic={studio.chooseMagic}
        onSticker={studio.chooseSticker}
      />
      <ConfirmDialog
        open={studio.confirmOpen}
        saving={studio.isSaving}
        onSave={() => void studio.confirmSave()}
        onDiscard={studio.discard}
        onKeep={studio.keepDrawing}
      />
      <GalleryDialog open={studio.galleryOpen} onClose={studio.closeGallery} />
    </div>
  )
}
