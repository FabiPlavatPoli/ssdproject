import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { storage } from '../firebase'

export const MAX_POSTER_BYTES = 5 * 1024 * 1024
const MAX_SIDE = 1600

/**
 * Shrink an image in the browser before upload (max 1600px on the long side, JPEG ~85%).
 * Keeps uploads small and strips camera metadata. Falls back to the original file if decoding fails.
 */
export async function compressImage(file) {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    return blob && blob.size < file.size ? blob : file
  } catch {
    return file
  }
}

/** Upload a poster for the given organizer. Returns { posterUrl, posterPath }. */
export async function uploadPoster(uid, file) {
  if (!file.type.startsWith('image/')) throw new Error('Posters must be an image (PNG, JPG or WebP).')
  const body = await compressImage(file)
  if (body.size > MAX_POSTER_BYTES) throw new Error('That image is too large. Use one under 5 MB.')
  const path = `posters/${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
  const objectRef = ref(storage, path)
  await uploadBytes(objectRef, body, { contentType: body.type || 'image/jpeg', cacheControl: 'public, max-age=31536000' })
  return { posterUrl: await getDownloadURL(objectRef), posterPath: path }
}

/** Best-effort delete (a missing file is not an error). */
export async function deletePoster(path) {
  if (!path) return
  try {
    await deleteObject(ref(storage, path))
  } catch (err) {
    if (err?.code !== 'storage/object-not-found') console.warn('Could not delete poster', err)
  }
}
