'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { FileUpload } from '@/components/tenders/FileUpload'
import { TenderForm, type TenderFormValues } from '@/components/tenders/TenderForm'
import { VendorSelector } from '@/components/tenders/VendorSelector'
import { Check, ChevronRight, Loader2, Upload, FileText, Users, Send } from 'lucide-react'
import type { Metadata } from 'next'

// Steps definition
const STEPS = [
  { id: 1, label: 'Upload',  icon: Upload,   description: 'Upload a PDF or start from scratch' },
  { id: 2, label: 'Details', icon: FileText, description: 'Review and complete tender details'  },
  { id: 3, label: 'Vendors', icon: Users,    description: 'Select vendors to invite'            },
  { id: 4, label: 'Publish', icon: Send,     description: 'Review and publish'                  },
]

interface WizardState {
  pdfUrl?: string
  pdfFilename?: string
  fields?: Partial<TenderFormValues>
  vendorIds: string[]
  tenderId?: string
}

function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <nav aria-label="Tender creation steps" className="mb-8">
      <ol className="flex items-center gap-0">
        {STEPS.map((step, index) => {
          const isCompleted = step.id < currentStep
          const isActive    = step.id === currentStep
          const isLast      = index === STEPS.length - 1

          return (
            <li key={step.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 border-2
                    ${isCompleted
                      ? 'bg-primary-500 border-primary-500 text-white'
                      : isActive
                      ? 'bg-white border-primary-500 text-primary-600'
                      : 'bg-white border-slate-300 text-slate-400'
                    }`}
                  aria-current={isActive ? 'step' : undefined}
                >
                  {isCompleted ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <step.icon size={15} aria-hidden="true" />
                  )}
                </div>
                <span
                  className={`text-xs font-medium hidden sm:block ${
                    isActive ? 'text-primary-600' : isCompleted ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {!isLast && (
                <div
                  className={`flex-1 h-0.5 mx-2 mt-[-18px] sm:mt-[-26px] transition-colors ${
                    isCompleted ? 'bg-primary-500' : 'bg-slate-200'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/* ── Step 1: Upload ─────────────────────────────────────────────── */
function Step1Upload({
  state,
  onPdfUploaded,
  onSkip,
}: {
  state: WizardState
  onPdfUploaded: (url: string, filename: string) => void
  onSkip: () => void
}) {
  const [isParsing, setIsParsing] = useState(false)
  const [parsedFields, setParsedFields] = useState<Partial<TenderFormValues> | null>(null)

  const handleUploadComplete = useCallback(
    async (url: string, filename: string) => {
      onPdfUploaded(url, filename)
      setIsParsing(true)

      try {
        const res = await fetch('/api/parse-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pdfUrl: url }),
        })

        if (res.ok) {
          const data = await res.json()
          setParsedFields(data.fields)
          toast.success('AI extracted tender details. Review them in the next step.')
        } else {
          toast.info('Could not auto-extract fields — you can fill them in manually.')
        }
      } catch {
        toast.info('PDF parsing unavailable — fill in the details manually.')
      } finally {
        setIsParsing(false)
      }
    },
    [onPdfUploaded],
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          Upload your tender document
        </h2>
        <p className="text-sm text-slate-500">
          Upload a PDF and we&apos;ll extract the details automatically, or skip to fill in manually.
        </p>
      </div>

      <FileUpload
        onUploadComplete={handleUploadComplete}
        onRemove={() => setParsedFields(null)}
        existingUrl={state.pdfUrl}
        existingFilename={state.pdfFilename}
      />

      {isParsing && (
        <div className="flex items-center gap-2.5 p-4 bg-primary-50 rounded-xl border border-primary-100">
          <Loader2 size={16} className="animate-spin text-primary-500 flex-shrink-0" />
          <p className="text-sm text-primary-700 font-medium">
            Extracting tender details with AI…
          </p>
        </div>
      )}

      {parsedFields && !isParsing && (
        <div className="p-4 bg-green-50 rounded-xl border border-green-200">
          <p className="text-sm font-semibold text-green-800 mb-1">
            Fields extracted successfully
          </p>
          <p className="text-xs text-green-700">
            Title, category, description, and requirements have been pre-filled. Review them in the next step.
          </p>
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => {
            if (!state.pdfUrl && !parsedFields) {
              onSkip()
            } else {
              onSkip()
            }
          }}
          disabled={isParsing}
          className="px-5 py-2.5 bg-primary-500 hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
        >
          {state.pdfUrl ? 'Next: Review Details' : 'Skip — Fill Manually'}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/* ── Step 2: Details ────────────────────────────────────────────── */
function Step2Details({
  state,
  onSave,
  onBack,
}: {
  state: WizardState
  onSave: (fields: TenderFormValues, tenderId: string) => void
  onBack: () => void
}) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = useCallback(
    async (values: TenderFormValues) => {
      setIsLoading(true)
      try {
        const res = await fetch('/api/tenders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...values,
            budget: values.budget ? parseFloat(values.budget) : undefined,
            deadline: values.deadline || undefined,
            pdfUrl: state.pdfUrl,
          }),
        })

        if (!res.ok) {
          const err = await res.json()
          toast.error(err.error ?? 'Failed to save tender.')
          return
        }

        const data = await res.json()
        toast.success('Tender saved as draft.')
        onSave(values, data.tender.id)
      } catch {
        toast.error('Something went wrong. Please try again.')
      } finally {
        setIsLoading(false)
      }
    },
    [state.pdfUrl, onSave],
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          Tender details
        </h2>
        <p className="text-sm text-slate-500">
          {state.pdfUrl
            ? 'Review the AI-extracted fields and make any corrections.'
            : 'Fill in the details for your tender.'}
        </p>
      </div>

      <TenderForm
        defaultValues={state.fields}
        onSubmit={handleSubmit}
        submitLabel="Save & Continue"
        isLoading={isLoading}
      />

      <button
        type="button"
        onClick={onBack}
        className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
      >
        Back
      </button>
    </div>
  )
}

/* ── Step 3: Vendors ────────────────────────────────────────────── */
function Step3Vendors({
  state,
  onSave,
  onBack,
}: {
  state: WizardState
  onSave: (vendorIds: string[]) => void
  onBack: () => void
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(state.vendorIds)
  const [isSaving, setIsSaving] = useState(false)

  const handleContinue = useCallback(async () => {
    if (!state.tenderId) return
    if (selectedIds.length === 0) {
      onSave([])
      return
    }

    setIsSaving(true)
    try {
      const res = await fetch(`/api/tenders/${state.tenderId}/vendors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorIds: selectedIds }),
      })

      if (!res.ok) {
        toast.error('Failed to add vendors. You can add them later.')
      } else {
        toast.success(`${selectedIds.length} vendor${selectedIds.length !== 1 ? 's' : ''} added.`)
      }
      onSave(selectedIds)
    } catch {
      toast.error('Failed to add vendors.')
    } finally {
      setIsSaving(false)
    }
  }, [selectedIds, state.tenderId, onSave])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          Select vendors to invite
        </h2>
        <p className="text-sm text-slate-500">
          Choose vendors from your database. You can also add them later from the tender detail page.
        </p>
      </div>

      <VendorSelector
        selectedIds={selectedIds}
        onChange={setSelectedIds}
      />

      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={handleContinue}
          disabled={isSaving}
          className="px-5 py-2.5 bg-primary-500 hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
        >
          {isSaving && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {selectedIds.length > 0
            ? `Continue with ${selectedIds.length} vendor${selectedIds.length !== 1 ? 's' : ''}`
            : 'Skip for now'}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          Back
        </button>
      </div>
    </div>
  )
}

/* ── Step 4: Publish ────────────────────────────────────────────── */
function Step4Publish({
  state,
  onBack,
}: {
  state: WizardState
  onBack: () => void
}) {
  const router = useRouter()
  const [isPublishing, setIsPublishing] = useState(false)

  const handlePublish = useCallback(async () => {
    if (!state.tenderId) return
    setIsPublishing(true)

    try {
      const res = await fetch(`/api/tenders/${state.tenderId}/publish`, {
        method: 'POST',
      })

      if (!res.ok) {
        toast.error('Failed to publish tender.')
        return
      }

      // Send email invitations if vendors were added
      if (state.vendorIds.length > 0) {
        await fetch(`/api/tenders/${state.tenderId}/send-emails`, {
          method: 'POST',
        }).catch(() => {
          // Non-fatal — emails can be resent from the detail page
          toast.info('Tender published. Email invitations will be sent shortly.')
        })
      }

      toast.success('Tender published! Vendor invitations are being sent.')
      router.push(`/tenders/${state.tenderId}`)
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsPublishing(false)
    }
  }, [state, router])

  const handleSaveAsDraft = useCallback(() => {
    toast.success('Tender saved as draft.')
    router.push('/tenders')
  }, [router])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">
          Review &amp; publish
        </h2>
        <p className="text-sm text-slate-500">
          Publishing will activate the tender and send invitation emails to selected vendors.
        </p>
      </div>

      {/* Summary card */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 divide-y divide-slate-100">
        {[
          { label: 'Title',     value: state.fields?.title ?? '—' },
          { label: 'Category',  value: state.fields?.category ?? '—' },
          { label: 'Deadline',  value: state.fields?.deadline ?? 'No deadline set' },
          { label: 'Budget',    value: state.fields?.budget ? `$${Number(state.fields.budget).toLocaleString()}` : 'Not specified' },
          { label: 'Vendors',   value: state.vendorIds.length > 0 ? `${state.vendorIds.length} selected` : 'None — can add later' },
          { label: 'PDF',       value: state.pdfFilename ?? 'No file uploaded' },
        ].map((row) => (
          <div key={row.label} className="flex items-start gap-4 px-4 py-3">
            <span className="text-xs font-semibold text-slate-500 w-20 flex-shrink-0 mt-0.5 uppercase tracking-wide">
              {row.label}
            </span>
            <span className="text-sm text-slate-800 flex-1">{row.value}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2">
        <button
          type="button"
          onClick={handlePublish}
          disabled={isPublishing}
          className="px-5 py-2.5 bg-primary-500 hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm inline-flex items-center gap-2"
        >
          {isPublishing ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Send size={16} aria-hidden="true" />
          )}
          Publish tender
        </button>
        <button
          type="button"
          onClick={handleSaveAsDraft}
          className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 border border-slate-300 hover:border-slate-400 rounded-lg transition-all duration-150"
        >
          Save as draft
        </button>
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          Back
        </button>
      </div>
    </div>
  )
}

/* ── Main wizard page ───────────────────────────────────────────── */
export default function NewTenderPage() {
  const [step, setStep] = useState(1)
  const [wizardState, setWizardState] = useState<WizardState>({ vendorIds: [] })

  return (
    <div className="max-w-2xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Create a new tender</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Follow the steps below to publish your tender and invite vendors.
        </p>
      </div>

      <StepIndicator currentStep={step} />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
        {step === 1 && (
          <Step1Upload
            state={wizardState}
            onPdfUploaded={(url, filename) =>
              setWizardState((s) => ({ ...s, pdfUrl: url, pdfFilename: filename }))
            }
            onSkip={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <Step2Details
            state={wizardState}
            onSave={(fields, tenderId) => {
              setWizardState((s) => ({ ...s, fields, tenderId }))
              setStep(3)
            }}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <Step3Vendors
            state={wizardState}
            onSave={(vendorIds) => {
              setWizardState((s) => ({ ...s, vendorIds }))
              setStep(4)
            }}
            onBack={() => setStep(2)}
          />
        )}
        {step === 4 && (
          <Step4Publish
            state={wizardState}
            onBack={() => setStep(3)}
          />
        )}
      </div>
    </div>
  )
}
