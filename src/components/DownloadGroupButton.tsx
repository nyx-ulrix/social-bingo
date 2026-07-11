import { useState } from 'react'
import { downloadGroupPhotos } from '../lib/downloadGroupPhotos'

type DownloadGroupButtonProps = {
  groupNumber: string
  photoCount?: number
}

export function DownloadGroupButton({ groupNumber, photoCount }: DownloadGroupButtonProps) {
  const [downloading, setDownloading] = useState(false)
  const [progress, setProgress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleDownload() {
    setDownloading(true)
    setError(null)
    setProgress('Preparing download…')

    try {
      await downloadGroupPhotos(groupNumber, (current, total) => {
        setProgress(`Downloading ${current} of ${total}…`)
      })
      setProgress(null)
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : 'Download failed.')
      setProgress(null)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading || (photoCount !== undefined && photoCount === 0)}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {downloading ? 'Downloading…' : `Download all group ${groupNumber} photos`}
      </button>
      {progress && <p className="text-sm text-brand-dark/70">{progress}</p>}
      {error && (
        <p className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
