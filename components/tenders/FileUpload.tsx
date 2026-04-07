'use client'

import { useCallback, useRef, useState } from 'react'
import { upload } from '@vercel/blob/client'
import { toast } from 'sonner'
import { UploadCloud, FileText, X, Loader2, CheckCircle2 } from 'lucide-react'

interface FileUploadProps {
  onUploadComplete: (url: string, filename: string) => void
  onRemove?: () => void
  /** Vercel Blob client-upload endpoint */
  uploadEndpoint?: string
  disabled?: boolean
  existingUrl?: string
  existingFilename?: string
}

type UploadState =
  | { status: 'idle' }
  | { status: 'uploading'; progress: number; filename: string }
  | { status: 'done'; url: string; filename: string }
  | { status: 'error'; message: string }

const MAX_SIZE_MB = 10
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024

export function FileUpload({
  onUploadComplete,
  onRemove,
  uploadEndpoint = '/api/upload',
  disabled = false,
  existingUrl,
  existingFilename,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [state, setState] = useState<UploadState>(
    existingUrl && existingFilename
      ? { status: 'done', url: existingUrl, filename: existingFilename }
      : { status: 'idle' },
  )

  const handleFile = useCallback(
    async (file: File) => {
      if (file.type !== 'application/pdf') {
        toast.error('Only PDF files are accepted.')
        return
      }
      if (file.size > MAX_SIZE_BYTES) {
        toast.error(`File is too large. Maximum size is ${MAX_SIZE_MB} MB.`)
        return
      }

      setState({ status: 'uploading', progress: 0, filename: file.name })

      try {
        const blob = await upload(file.name, file, {
          access: 'public',
          handleUploadUrl: uploadEndpoint,
          onUploadProgress: (progressEvent) => {
            const pct = Math.round(
              (progressEvent.loaded / (progressEvent.total ?? file.size)) * 100,
            )
            setState({ status: 'uploading', progress: pct, filename: file.name })
          },
        })

        setState({ status: 'done', url: blob.url, filename: file.name })
        onUploadComplete(blob.url, file.name)
        toast.success('File uploaded successfully.')
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed. Please try again.'
        setState({ status: 'error', message })
        toast.error(message)
      }
    },
    [uploadEndpoint, onUploadComplete],
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
      // Reset input so the same file can be re-selected after removal
      e.target.value = ''
    },
    [handleFile],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setDragging(false)
      const file = e.dataTransfer.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  const handleRemove = useCallback(() => {
    setState({ status: 'idle' })
    onRemove?.()
  }, [onRemove])

  const isUploading = state.status === 'uploading'
  const isDone      = state.status === 'done'
  const isError     = state.status === 'error'

  /* ── Done state ──────────────────────────── */
  if (isDone) {
    return (
      <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
        <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-green-800 truncate">
            {state.filename}
          </p>
          <p className="text-xs text-green-600 mt-0.5">Uploaded successfully</p>
        </div>
        <button
          type="button"
          onClick={handleRemove}
          disabled={disabled}
          className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-lg transition-colors"
          aria-label="Remove uploaded file"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    )
  }

  /* ── Uploading state ─────────────────────── */
  if (isUploading) {
    return (
      <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
        <div className="flex items-center gap-3 mb-3">
          <Loader2 size={18} className="text-primary-500 animate-spin flex-shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700 truncate">
            Uploading {state.filename}…
          </p>
          <span className="ml-auto text-xs font-semibold text-primary-600 flex-shrink-0">
            {state.progress}%
          </span>
        </div>
        <div
          className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden"
          role="progressbar"
          aria-valuenow={state.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Upload progress: ${state.progress}%`}
        >
          <div
            className="bg-primary-500 h-full rounded-full transition-all duration-200"
            style={{ width: `${state.progress}%` }}
          />
        </div>
      </div>
    )
  }

  /* ── Idle / error drop zone ──────────────── */
  return (
    <div>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload PDF file. Drag and drop or click to select."
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-150
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${dragging
            ? 'border-primary-400 bg-primary-50'
            : isError
            ? 'border-red-300 bg-red-50 hover:border-red-400'
            : 'border-slate-300 bg-slate-50 hover:border-primary-400 hover:bg-primary-50/30'
          }`}
      >
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${dragging ? 'bg-primary-100' : 'bg-slate-100'}`}>
          {isError ? (
            <FileText size={22} className="text-red-400" aria-hidden="true" />
          ) : (
            <UploadCloud
              size={22}
              className={`transition-colors ${dragging ? 'text-primary-500' : 'text-slate-400'}`}
              aria-hidden="true"
            />
          )}
        </div>

        <div className="text-center">
          <p className="text-sm font-medium text-slate-700">
            {dragging ? 'Drop your PDF here' : 'Drag & drop your PDF here'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            or <span className="text-primary-500 font-medium">click to browse</span>
            {' '}— PDF only, max {MAX_SIZE_MB} MB
          </p>
        </div>

        {isError && (
          <p className="text-xs text-red-600 text-center" role="alert">
            {state.message}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleInputChange}
        disabled={disabled}
      />
    </div>
  )
}
