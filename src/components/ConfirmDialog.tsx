import { useDialog } from './useDialog.ts'

type ConfirmDialogProps = {
  open: boolean
  saving: boolean
  onSave: () => void
  onDiscard: () => void
  onKeep: () => void
}

export function ConfirmDialog({ open, saving, onSave, onDiscard, onKeep }: ConfirmDialogProps) {
  const ref = useDialog(open)
  return (
    <dialog
      ref={ref}
      className="confirm-dialog"
      aria-labelledby="new-picture-title"
      onCancel={(event) => {
        event.preventDefault()
        onKeep()
      }}
    >
      {open ? (
        <div className="confirm-body">
          <h2 id="new-picture-title">Start a new picture?</h2>
          <p>This one is not saved yet.</p>
          <div className="confirm-actions">
            <button type="button" className="btn btn-sun" onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save it'}
            </button>
            <button type="button" className="btn" onClick={onKeep} autoFocus>
              Keep drawing
            </button>
            <button type="button" className="btn btn-quiet" onClick={onDiscard}>
              Don't save
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
