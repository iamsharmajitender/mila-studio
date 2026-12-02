const DB_NAME = 'mila-studio'
const STORE = 'pictures'

export type PictureRecord = {
  id: number
  createdAt: number
  blob: Blob
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open pictures'))
  })
}

function finish(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Could not update pictures'))
    tx.onabort = () => reject(tx.error ?? new Error('Could not update pictures'))
  })
}

export async function savePicture(blob: Blob): Promise<void> {
  const db = await openDb()
  try {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).add({ createdAt: Date.now(), blob })
    await finish(tx)
  } finally {
    db.close()
  }
}

export async function listPictures(): Promise<PictureRecord[]> {
  const db = await openDb()
  try {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).getAll()
    const records = await new Promise<PictureRecord[]>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result as PictureRecord[])
      request.onerror = () => reject(request.error ?? new Error('Could not read pictures'))
    })
    await finish(tx)
    return records.sort((a, b) => b.createdAt - a.createdAt)
  } finally {
    db.close()
  }
}

export async function deletePicture(id: number): Promise<void> {
  const db = await openDb()
  try {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(id)
    await finish(tx)
  } finally {
    db.close()
  }
}
