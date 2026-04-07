'use client'

import { useState, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { Upload, X, CheckCircle2, AlertTriangle, Loader2, FileText } from 'lucide-react'

interface ImportSummary {
  imported: number
  skipped: number
  errors: Array<{ row: number; reason: string }>
}

interface CSVImportModalProps {
  open: boolean
  onClose: () => void
  onImportComplete: () => void
}

const EXPECTED_COLUMNS = ['name', 'email', 'phone', 'country', 'website', 'categoryTags', 'certifications', 'yearsInBusiness', 'notes']

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length === 0) return { headers: [], rows: [] }
  const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, ''))
  const rows = lines.slice(1).map((line) => parseCSVLine(line))
  return { headers, rows }
}

type StepState =
  | { step: 'idle' }
  | { step: 'preview'; headers: string[]; rows: string[][]; filename: string }
  | { step: 'importing' }
  | { step: 'done'; summary: ImportSummary }

export function CSVImportModal({ open, onClose, onImportComplete }: CSVImportModalProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<StepState>({ step: 'idle' })
  const [dragging, setDragging] = useState(false)

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file.')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      const { headers, rows } = parseCSV(text)
      if (headers.length === 0) {
        toast.error('The CSV file appears to be empty.')
        return
      }
      setState({ step: 'preview', headers, rows, filename: file.name })
    }
    reader.readAsText(file)
  }, [])

  const handleImport = useCallback(async () => {
    if (state.step !== 'preview') return
    setState({ step: 'importing' })

    try {
      // Build header → index map
      const headerMap: Record<string, number> = {}
      state.headers.forEach((h, i) => { headerMap[h] = i })

      const vendors = state.rows
        .filter((row) => row.some((cell) => cell.trim()))
        .map((row) => ({
          name:            row[headerMap['name']]            ?? '',
          email:           row[headerMap['email']]           ?? '',
          phone:           row[headerMap['phone']]           ?? null,
          country:         row[headerMap['country']]         ?? null,
          website:         row[headerMap['website']]         ?? null,
          categoryTags:    row[headerMap['categorytags']]?.split(';').map((t) => t.trim()).filter(Boolean) ?? [],
          certifications:  row[headerMap['certifications']]?.split(';').map((t) => t.trim()).filter(Boolean) ?? [],
          yearsInBusiness: row[headerMap['yearsinbusiness']] ? parseInt(row[headerMap['yearsinbusiness']], 10) || null : null,
          notes:           row[headerMap['notes']]           ?? null,
        }))

      const res = await fetch('/api/vendors/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendors }),
      })

      if (!res.ok) {
        const err = await res.json()
        toast.error(err.error ?? 'Import failed.')
        setState({ step: 'preview', headers: state.headers, rows: state.rows, filename: '' })
        return
      }

      const data = await res.json()
      setState({ step: 'done', summary: data.summary })
      toast.success(`Imported ${data.summary.imported} vendor${data.summary.imported !== 1 ? 's' : ''}.`)
      onImportComplete()
    } catch {
      toast.error('Import failed. Please try again.')
      setState({ step: 'idle' })
    }
  }, [state, onImportComplete])

  const handleReset = useCallback(() => {
    setState({ step: 'idle' })
    if (inputRef.current) inputRef.current.value = ''
  }, [])

  const handleClose = useCallback(() => {
    handleReset()
    onClose()
  }, [handleReset, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import vendors from CSV"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">Import vendors from CSV</h2>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">

          {/* ── Idle: drop zone ─────────────────────── */}
          {state.step === 'idle' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Upload a CSV file with vendor data. Required columns:{' '}
                <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">name</code>,{' '}
                <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">email</code>.
                Optional: phone, country, website, categoryTags (semicolon-separated), certifications, yearsInBusiness, notes.
              </p>

              <div
                role="button"
                tabIndex={0}
                aria-label="Upload CSV file"
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click() } }}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  const file = e.dataTransfer.files?.[0]
                  if (file) handleFile(file)
                }}
                className={`flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-150
                  ${dragging ? 'border-primary-400 bg-primary-50' : 'border-slate-300 bg-slate-50 hover:border-primary-400 hover:bg-primary-50/30'}`}
              >
                <Upload size={24} className={dragging ? 'text-primary-500' : 'text-slate-400'} aria-hidden="true" />
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-700">
                    {dragging ? 'Drop your CSV here' : 'Drag & drop or click to upload'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">CSV files only</p>
                </div>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                aria-hidden="true"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
              />
            </div>
          )}

          {/* ── Preview ──────────────────────────────── */}
          {state.step === 'preview' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <FileText size={16} className="text-slate-400" aria-hidden="true" />
                <span className="font-medium truncate">{state.filename}</span>
                <span className="text-slate-400">·</span>
                <span>{state.rows.length} row{state.rows.length !== 1 ? 's' : ''} detected</span>
              </div>

              {/* Column mapping preview */}
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">
                  Columns detected
                </p>
                <div className="flex flex-wrap gap-2">
                  {state.headers.map((h) => {
                    const isKnown = EXPECTED_COLUMNS.includes(h)
                    return (
                      <span
                        key={h}
                        className={`text-xs px-2 py-1 rounded-full font-medium border ${
                          isKnown
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {h}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Data preview table */}
              <div className="overflow-x-auto rounded-lg border border-slate-200 max-h-48 overflow-y-auto">
                <table className="w-full text-xs" aria-label="CSV data preview">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      {state.headers.slice(0, 5).map((h) => (
                        <th key={h} className="px-3 py-2 text-left text-slate-600 font-semibold whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                      {state.headers.length > 5 && (
                        <th className="px-3 py-2 text-slate-400">+{state.headers.length - 5} more</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.rows.slice(0, 5).map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        {row.slice(0, 5).map((cell, j) => (
                          <td key={j} className="px-3 py-2 text-slate-700 truncate max-w-[120px]">
                            {cell || <span className="text-slate-300">—</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {state.rows.length > 5 && (
                <p className="text-xs text-slate-400 text-center">
                  Showing 5 of {state.rows.length} rows
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleImport}
                  className="px-4 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
                >
                  Import {state.rows.length} vendor{state.rows.length !== 1 ? 's' : ''}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 text-sm text-slate-600 border border-slate-300 hover:border-slate-400 rounded-lg transition-all"
                >
                  Choose different file
                </button>
              </div>
            </div>
          )}

          {/* ── Importing ────────────────────────────── */}
          {state.step === 'importing' && (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <Loader2 size={28} className="text-primary-500 animate-spin" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">Importing vendors…</p>
            </div>
          )}

          {/* ── Done ─────────────────────────────────── */}
          {state.step === 'done' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
                <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-green-800">Import complete</p>
                  <p className="text-xs text-green-700 mt-0.5">
                    {state.summary.imported} imported · {state.summary.skipped} skipped
                  </p>
                </div>
              </div>

              {state.summary.errors.length > 0 && (
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={16} className="text-amber-600" aria-hidden="true" />
                    <p className="text-xs font-semibold text-amber-800">
                      {state.summary.errors.length} row{state.summary.errors.length !== 1 ? 's' : ''} had errors
                    </p>
                  </div>
                  <ul className="space-y-1 max-h-28 overflow-y-auto">
                    {state.summary.errors.slice(0, 10).map((e) => (
                      <li key={e.row} className="text-xs text-amber-700">
                        Row {e.row}: {e.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="w-full px-4 py-2 bg-primary-500 hover:bg-primary-hover text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
