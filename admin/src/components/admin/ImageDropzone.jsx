import { useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, ImagePlus, Loader2, RefreshCw, Trash2, Upload } from 'lucide-react'
import { uploadHeroSlideImage } from '../../services/api.js'

const ACCEPTED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])
const MAX_BYTES = 5 * 1024 * 1024

function readImageDimensions(file) {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight }
      URL.revokeObjectURL(objectUrl)
      resolve(dims)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(null)
    }
    img.src = objectUrl
  })
}

export default function ImageDropzone({
  label,
  recommendedRatio,
  aspectHint,
  value,
  onChange,
  variant = 'desktop',
  presets = [],
}) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [metaNote, setMetaNote] = useState('')

  const validateAndUpload = async (file) => {
    if (!file) return
    setError('')
    setMetaNote('')

    if (!ACCEPTED_MIME.has(file.type)) {
      setError('Unsupported format. Only JPG, JPEG, PNG, and WebP images are allowed.')
      return
    }

    if (file.size > MAX_BYTES) {
      setError('Image exceeds 5 MB limit. Please choose a smaller file.')
      return
    }

    const dims = await readImageDimensions(file)
    if (!dims || dims.width < 200 || dims.height < 200) {
      setError('Image resolution is too small (minimum 200×200 px required).')
      return
    }

    const ratio = dims.width / dims.height
    const isDesktop = variant === 'desktop'
    const ratioNote = isDesktop
      ? ratio < 1.2
        ? `${dims.width}×${dims.height}px uploaded (16:9 landscape recommended for desktop)`
        : `${dims.width}×${dims.height}px · Great for desktop`
      : ratio > 1.15
        ? `${dims.width}×${dims.height}px uploaded (4:5 or 3:4 portrait recommended for mobile)`
        : `${dims.width}×${dims.height}px · Great for mobile`

    try {
      setUploading(true)
      setProgress(10)
      const res = await uploadHeroSlideImage(file, (pct) => setProgress(pct))
      onChange(res.url)
      setMetaNote(`${ratioNote}${res.storage === 'cloudinary' ? ' · Cloudinary CDN' : ''}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
      setProgress(0)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    validateAndUpload(file)
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-gold/25 bg-ivory p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-forest">{label}</p>
          <p className="text-[11px] text-ink/60">
            Recommended ratio: <strong>{recommendedRatio}</strong> · JPG, JPEG, PNG, WebP (max 5 MB)
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(e) => validateAndUpload(e.target.files?.[0])}
        className="hidden"
      />

      {value ? (
        <div className="flex flex-col gap-3">
          <div
            className={`relative overflow-hidden rounded-xl border border-gold/30 bg-white ${
              aspectHint || (variant === 'desktop' ? 'aspect-video' : 'mx-auto aspect-[4/5] w-44')
            }`}
          >
            <img src={value} alt={label} className="size-full object-cover" />
            {uploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-forest/70 text-ivory">
                <Loader2 className="size-6 animate-spin text-gold" />
                <span className="text-xs font-semibold">Uploading {progress}%</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white disabled:opacity-50"
            >
              <RefreshCw className="size-3.5" /> Replace Image
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => {
                onChange('')
                setMetaNote('')
                setError('')
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
            >
              <Trash2 className="size-3.5" /> Remove Image
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-4 py-7 text-center transition ${
            dragging ? 'border-brand bg-brand/5' : 'border-gold/40 bg-white hover:border-gold'
          }`}
        >
          {uploading ? (
            <div className="flex w-full max-w-xs flex-col items-center gap-2">
              <Loader2 className="size-7 animate-spin text-brand" />
              <p className="text-xs font-semibold text-forest">Uploading image... {progress}%</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-cream">
                <div className="h-full bg-brand transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : (
            <>
              <span className="flex size-11 items-center justify-center rounded-full bg-cream text-brand">
                <ImagePlus className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-forest">Drag &amp; drop image here</p>
                <p className="text-[11px] text-ink/55">or click Browse Files below</p>
              </div>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-gold-light transition hover:bg-brand"
              >
                <Upload className="size-3.5" /> Browse Files
              </button>
            </>
          )}
        </div>
      )}

      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-700">
          <AlertCircle className="size-3.5 shrink-0" /> {error}
        </p>
      )}

      {metaNote && !error && (
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
          <CheckCircle2 className="size-3.5 shrink-0" /> {metaNote}
        </p>
      )}

      <div className="flex flex-col gap-1.5 pt-1">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste image path/URL (/images/hero-jaggery.png or https://...)"
          className="w-full rounded-xl border border-gold/30 bg-white px-3 py-1.5 text-xs text-ink focus:border-brand focus:outline-none"
        />
        {presets.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/50">Quick Assets:</span>
            {presets.map((p) => (
              <button
                key={p.url}
                type="button"
                onClick={() => {
                  onChange(p.url)
                  setError('')
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  value === p.url
                    ? 'border-brand bg-brand text-white'
                    : 'border-gold/30 bg-white text-ink/75 hover:border-gold'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
