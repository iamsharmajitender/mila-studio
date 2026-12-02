import { useEffect, useState } from 'react'
import { deletePicture, listPictures } from '../studio/gallery.ts'
import { useDialog } from './useDialog.ts'

type GalleryPic = { id: number; createdAt: number; url: string }

function formatWhen(ms: number) {
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms))
}

export function GalleryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useDialog(open)
  return (
    <dialog
      ref={ref}
      className="gallery-dialog"
      aria-labelledby="gallery-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      {open ? <GalleryContents onClose={onClose} /> : null}
    </dialog>
  )
}

function GalleryContents({ onClose }: { onClose: () => void }) {
  const [pics, setPics] = useState<GalleryPic[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [viewing, setViewing] = useState<number | null>(null)
  const [pendingDelete, setPendingDelete] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const created: string[] = []
    listPictures()
      .then((records) => {
        const next = records.map((record) => {
          const url = URL.createObjectURL(record.blob)
          created.push(url)
          return { id: record.id, createdAt: record.createdAt, url }
        })
        if (cancelled) {
          next.forEach((pic) => URL.revokeObjectURL(pic.url))
          return
        }
        setPics(next)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => {
      cancelled = true
      created.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const current = pics.find((pic) => pic.id === viewing) ?? null

  async function remove(id: number) {
    setDeleteError(null)
    try {
      await deletePicture(id)
      setPics((prev) => {
        const found = prev.find((pic) => pic.id === id)
        if (found) URL.revokeObjectURL(found.url)
        return prev.filter((pic) => pic.id !== id)
      })
      setViewing(null)
      setPendingDelete(false)
    } catch {
      setDeleteError('That picture is still here. Try again.')
    }
  }

  return (
    <>
      <div className="dialog-bar">
        <h2 id="gallery-title">My pictures</h2>
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="gallery-body">
        {status === 'loading' ? <p role="status">Opening your pictures…</p> : null}
        {status === 'error' ? (
          <p role="alert">Pictures could not be opened on this tablet.</p>
        ) : null}
        {status === 'ready' && pics.length === 0 ? (
          <div className="empty" role="status">
            <h3>No pictures yet</h3>
            <p>Draw something, then tap Keep.</p>
          </div>
        ) : null}
        {status === 'ready' && current ? (
          <div className="viewer">
            <img src={current.url} alt={`Picture from ${formatWhen(current.createdAt)}`} />
            <p className="when">{formatWhen(current.createdAt)}</p>
            {deleteError ? <p role="alert">{deleteError}</p> : null}
            {pendingDelete ? (
              <div className="viewer-actions">
                <p>Delete this picture?</p>
                <button type="button" className="btn" onClick={() => setPendingDelete(false)}>
                  Keep it
                </button>
                <button type="button" className="btn btn-danger" onClick={() => void remove(current.id)}>
                  Delete
                </button>
              </div>
            ) : (
              <div className="viewer-actions">
                <button type="button" className="btn" onClick={() => setViewing(null)}>
                  All pictures
                </button>
                <button type="button" className="btn btn-quiet" onClick={() => setPendingDelete(true)}>
                  Delete
                </button>
              </div>
            )}
          </div>
        ) : null}
        {status === 'ready' && !current && pics.length > 0 ? (
          <ul className="thumbs">
            {pics.map((pic) => {
              const when = formatWhen(pic.createdAt)
              return (
                <li key={pic.id}>
                  <button
                    type="button"
                    className="thumb"
                    onClick={() => {
                      setPendingDelete(false)
                      setViewing(pic.id)
                    }}
                    aria-label={`Open picture from ${when}`}
                  >
                    <img src={pic.url} alt="" />
                    <span>{when}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </>
  )
}
