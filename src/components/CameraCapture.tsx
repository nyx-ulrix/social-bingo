import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { BingoTile, Submission } from '../types/database'

const MAX_FILE_SIZE = 5 * 1024 * 1024

type CameraCaptureProps = {
  tile: BingoTile
  playerId: string
  existingSubmission: Submission | null
  onClose: () => void
  onSuccess: () => void
  onSessionInvalid: () => void
}

type CaptureState = 'preview' | 'uploading' | 'error'
type FacingMode = 'environment' | 'user'

async function openCameraStream(facing: FacingMode): Promise<MediaStream> {
  const attempts: MediaStreamConstraints[] = [
    { video: { facingMode: { exact: facing } }, audio: false },
    { video: { facingMode: { ideal: facing } }, audio: false },
    { video: { facingMode: facing }, audio: false },
  ]

  let lastError: unknown

  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints)
    } catch (error) {
      lastError = error
    }
  }

  throw lastError ?? new Error('Camera unavailable')
}

export function CameraCapture({
  tile,
  playerId,
  existingSubmission,
  onClose,
  onSuccess,
  onSessionInvalid,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [state, setState] = useState<CaptureState>('preview')
  const [error, setError] = useState<string | null>(null)
  const [useFallback, setUseFallback] = useState(false)
  const [facingMode, setFacingMode] = useState<FacingMode>('user')
  const [cameraReady, setCameraReady] = useState(false)

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraReady(false)
  }, [])

  const startCamera = useCallback(
    async (facing: FacingMode) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setUseFallback(true)
        return
      }

      stopStream()
      setState('preview')
      setError(null)

      try {
        const stream = await openCameraStream(facing)

        streamRef.current = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }

        setUseFallback(false)
        setCameraReady(true)
      } catch {
        setUseFallback(true)
        setCameraReady(false)
        setError('Camera unavailable. Use the button below to take a photo.')
      }
    },
    [stopStream],
  )

  useEffect(() => {
    startCamera(facingMode)

    return () => {
      stopStream()
    }
  }, [facingMode, startCamera, stopStream])

  const toggleCamera = () => {
    setFacingMode((current) => (current === 'environment' ? 'user' : 'environment'))
  }

  const handleSessionError = (message: string) => {
    setState('error')
    setError(message)
    onSessionInvalid()
  }

  const uploadPhoto = async (blob: Blob) => {
    if (blob.size > MAX_FILE_SIZE) {
      setState('error')
      setError('Photo is too large. Please try again with a smaller image.')
      return
    }

    setState('uploading')
    setError(null)

    const storagePath = `${playerId}/${tile.id}/${Date.now()}.jpg`
    const oldStoragePath = existingSubmission?.storage_path

    const { error: uploadError } = await supabase.storage
      .from('submissions')
      .upload(storagePath, blob, {
        contentType: 'image/jpeg',
        upsert: false,
      })

    if (uploadError) {
      setState('error')
      setError(uploadError.message)
      return
    }

    if (existingSubmission) {
      const { error: updateError } = await supabase
        .from('submissions')
        .update({
          storage_path: storagePath,
          captured_at: new Date().toISOString(),
        })
        .eq('id', existingSubmission.id)

      if (updateError) {
        await supabase.storage.from('submissions').remove([storagePath])
        setState('error')
        setError(updateError.message)
        return
      }

      if (oldStoragePath && oldStoragePath !== storagePath) {
        await supabase.storage.from('submissions').remove([oldStoragePath])
      }
    } else {
      const { error: insertError } = await supabase.from('submissions').insert({
        tile_id: tile.id,
        player_id: playerId,
        storage_path: storagePath,
      })

      if (insertError) {
        await supabase.storage.from('submissions').remove([storagePath])
        if (insertError.code === '23503') {
          handleSessionError('Your session expired. Please sign in again.')
          return
        }
        setState('error')
        setError(insertError.message)
        return
      }
    }

    stopStream()
    onSuccess()
  }

  const handleCapture = async () => {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (!video || !canvas) return

    const width = video.videoWidth
    const height = video.videoHeight

    if (!width || !height) {
      setState('error')
      setError('Camera is not ready yet. Please wait a moment and try again.')
      return
    }

    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0, width, height)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85),
    )

    if (!blob) {
      setState('error')
      setError('Could not capture photo. Please try again.')
      return
    }

    await uploadPhoto(blob)
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setState('error')
      setError('Please select an image file.')
      return
    }

    await uploadPhoto(file)
  }

  const handleClose = () => {
    stopStream()
    onClose()
  }

  // Esc closes the camera, except mid-upload.
  const closeRef = useRef(handleClose)
  closeRef.current = handleClose
  useEffect(() => {
    if (state === 'uploading') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state])

  return (
    <div className="camera-overlay" role="dialog" aria-modal="true" aria-label="Take photo">
      <div className="camera-overlay__header">
        <button type="button" className="camera-overlay__close" onClick={handleClose} aria-label="Close camera">
          ✕
        </button>
        <p className="camera-overlay__prompt">{tile.prompt_text}</p>
      </div>

      <div className="camera-overlay__body">
        {state === 'uploading' ? (
          <div className="camera-overlay__status">
            <div className="spinner" aria-hidden="true" />
            <p>Uploading photo…</p>
          </div>
        ) : useFallback ? (
          <div className="camera-overlay__fallback">
            <p>{error ?? 'Tap below to open your camera.'}</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture={facingMode === 'user' ? 'user' : 'environment'}
              className="camera-overlay__file-input"
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="camera-overlay__capture"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.capture = facingMode === 'user' ? 'user' : 'environment'
                  fileInputRef.current.click()
                }
              }}
            >
              Open Camera
            </button>
            <button
              type="button"
              className="camera-overlay__flip"
              onClick={toggleCamera}
            >
              {facingMode === 'environment' ? 'Front camera' : 'Back camera'}
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              className={`camera-overlay__video${facingMode === 'user' ? ' camera-overlay__video--mirrored' : ''}`}
              playsInline
              muted
              autoPlay
            />
            {!cameraReady ? (
              <div className="camera-overlay__status camera-overlay__status--overlay">
                <div className="spinner" aria-hidden="true" />
              </div>
            ) : null}
          </>
        )}
      </div>

      {!useFallback && state !== 'uploading' ? (
        <div className="camera-overlay__controls">
          {state === 'error' && error ? (
            <p className="camera-overlay__error">{error}</p>
          ) : null}
          <div className="camera-overlay__actions">
            <button
              type="button"
              className="camera-overlay__flip"
              onClick={toggleCamera}
              aria-label={facingMode === 'environment' ? 'Switch to front camera' : 'Switch to back camera'}
            >
              ↻ {facingMode === 'environment' ? 'Front' : 'Back'}
            </button>
            <button
              type="button"
              className="camera-overlay__capture"
              onClick={handleCapture}
              disabled={!cameraReady}
            >
              {existingSubmission ? 'Retake' : 'Capture'}
            </button>
          </div>
        </div>
      ) : null}

      {useFallback && state === 'error' && error ? (
        <p className="camera-overlay__error">{error}</p>
      ) : null}

      <canvas ref={canvasRef} className="camera-overlay__canvas" aria-hidden="true" />
    </div>
  )
}
