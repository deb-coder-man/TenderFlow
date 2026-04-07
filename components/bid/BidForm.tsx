'use client'

import { useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { FileUpload } from '@/components/tenders/FileUpload'
import { BidConfirmation } from './BidConfirmation'
import { Loader2, Send, DollarSign } from 'lucide-react'

const bidSchema = z.object({
  quotedPrice: z
    .string()
    .min(1, 'Quoted price is required')
    .refine(
      (v) => !isNaN(Number(v.replace(/,/g, ''))) && Number(v.replace(/,/g, '')) > 0,
      'Enter a valid price greater than 0',
    ),
  notes: z
    .string()
    .max(2000, 'Notes must be under 2000 characters')
    .optional(),
})

type BidFormValues = z.infer<typeof bidSchema>

interface BidFormProps {
  token: string
  tenderTitle: string
  vendorName?: string
}

export function BidForm({ token, tenderTitle, vendorName }: BidFormProps) {
  const [pdfUrl, setPdfUrl] = useState<string | undefined>()
  const [submitted, setSubmitted] = useState(false)
  const [submittedPrice, setSubmittedPrice] = useState(0)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BidFormValues>({
    resolver: zodResolver(bidSchema),
  })

  const onSubmit = useCallback(
    async (values: BidFormValues) => {
      const price = parseFloat(values.quotedPrice.replace(/,/g, ''))
      try {
        const res = await fetch(`/api/bid/${token}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quotedPrice: price,
            notes: values.notes || null,
            pdfUrl: pdfUrl || null,
          }),
        })

        if (!res.ok) {
          const data = await res.json()
          toast.error(data.error ?? 'Failed to submit bid. Please try again.')
          return
        }

        setSubmittedPrice(price)
        setSubmitted(true)
      } catch {
        toast.error('Something went wrong. Please check your connection and try again.')
      }
    },
    [token, pdfUrl],
  )

  if (submitted) {
    return (
      <BidConfirmation
        tenderTitle={tenderTitle}
        quotedPrice={submittedPrice}
        vendorName={vendorName}
      />
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5"
      aria-label="Bid submission form"
    >
      {/* Quoted price — the most important field, prominent */}
      <div>
        <label
          htmlFor="quotedPrice"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Your quoted price{' '}
          <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <div className="relative">
          <DollarSign
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="quotedPrice"
            type="text"
            inputMode="decimal"
            autoFocus
            placeholder="0.00"
            className={`w-full pl-9 pr-4 py-3 text-base font-semibold rounded-xl border bg-white text-slate-900 placeholder:text-slate-300 transition-colors duration-150
              focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500
              ${errors.quotedPrice
                ? 'border-red-400 focus:ring-red-400/30 focus:border-red-400'
                : 'border-slate-300 hover:border-slate-400'
              }`}
            aria-describedby={errors.quotedPrice ? 'price-error' : undefined}
            aria-required="true"
            {...register('quotedPrice')}
          />
        </div>
        {errors.quotedPrice && (
          <p id="price-error" className="mt-1.5 text-xs text-red-600" role="alert">
            {errors.quotedPrice.message}
          </p>
        )}
        <p className="mt-1.5 text-xs text-slate-400">
          Enter your total quoted price in USD, excluding taxes unless otherwise stated.
        </p>
      </div>

      {/* Notes — optional */}
      <div>
        <label
          htmlFor="notes"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Notes{' '}
          <span className="text-xs font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={4}
          placeholder="Any clarifications, conditions, or context about your quote…"
          className={`w-full px-4 py-3 text-sm rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 resize-y min-h-[96px] transition-colors duration-150
            focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500
            ${errors.notes
              ? 'border-red-400 focus:ring-red-400/30 focus:border-red-400'
              : 'border-slate-300 hover:border-slate-400'
            }`}
          aria-describedby={errors.notes ? 'notes-error' : undefined}
          {...register('notes')}
        />
        {errors.notes && (
          <p id="notes-error" className="mt-1.5 text-xs text-red-600" role="alert">
            {errors.notes.message}
          </p>
        )}
      </div>

      {/* PDF attachment — optional */}
      <div>
        <p className="block text-sm font-semibold text-slate-800 mb-1.5">
          Attach your proposal{' '}
          <span className="text-xs font-normal text-slate-400">(optional)</span>
        </p>
        <FileUpload
          onUploadComplete={(url) => setPdfUrl(url)}
          onRemove={() => setPdfUrl(undefined)}
          uploadEndpoint="/api/upload"
        />
        <p className="mt-1.5 text-xs text-slate-400">
          PDF only, max 10 MB. Attaching a detailed proposal can strengthen your bid.
        </p>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-teal-500 hover:bg-teal-600 disabled:opacity-60 disabled:cursor-not-allowed text-white text-base font-bold rounded-xl transition-colors duration-150 shadow-sm"
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              Submitting your bid…
            </>
          ) : (
            <>
              <Send size={18} aria-hidden="true" />
              Submit bid
            </>
          )}
        </button>

        <p className="text-xs text-center text-slate-400 mt-3">
          No account required. Your bid is sent directly to the buyer.
        </p>
      </div>
    </form>
  )
}
