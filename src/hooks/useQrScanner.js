import { useCallback, useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'

const SCAN_INTERVAL_MS = 150
const MAX_WIDTH = 640

/**
 * Camera + QR decoding. Render <video ref={videoRef} /> at all times (it can be hidden),
 * call start() from a user gesture, and onDecode fires with each decoded string while not paused.
 */
export function useQrScanner({ onDecode, paused = false }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const canvasRef = useRef(null)
  const onDecodeRef = useRef(onDecode)
  const pausedRef = useRef(paused)
  const [status, setStatus] = useState('idle') // idle | starting | active | error
  const [error, setError] = useState('')

  useEffect(() => {
    onDecodeRef.current = onDecode
  }, [onDecode])
  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('idle')
  }, [])

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser does not support camera access.')
      setStatus('error')
      return
    }
    setError('')
    setStatus('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      const video = videoRef.current
      video.srcObject = stream
      await video.play()
      setStatus('active')
    } catch (e) {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setError(
        e?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access in your browser and try again.'
          : e?.name === 'NotFoundError'
            ? 'No camera was found on this device.'
            : 'Could not start the camera.',
      )
      setStatus('error')
    }
  }, [])

  // Decode loop
  useEffect(() => {
    if (status !== 'active') return
    canvasRef.current ??= document.createElement('canvas')
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    const id = setInterval(() => {
      const video = videoRef.current
      if (pausedRef.current || !video || video.readyState < 2 || !video.videoWidth) return
      const scale = Math.min(1, MAX_WIDTH / video.videoWidth)
      const w = Math.round(video.videoWidth * scale)
      const h = Math.round(video.videoHeight * scale)
      canvas.width = w
      canvas.height = h
      ctx.drawImage(video, 0, 0, w, h)
      const { data } = ctx.getImageData(0, 0, w, h)
      const result = jsQR(data, w, h, { inversionAttempts: 'dontInvert' })
      if (result?.data) onDecodeRef.current?.(result.data)
    }, SCAN_INTERVAL_MS)

    return () => clearInterval(id)
  }, [status])

  // Release the camera when leaving the page
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), [])

  return { videoRef, status, error, start, stop }
}
