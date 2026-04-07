'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'

export const tenderSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title must be under 200 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .min(20, 'Description must be at least 20 characters')
    .max(5000, 'Description must be under 5000 characters'),
  category: z
    .string()
    .min(1, 'Category is required')
    .max(100, 'Category must be under 100 characters'),
  requirements: z
    .string()
    .min(1, 'Requirements are required')
    .min(10, 'Requirements must be at least 10 characters')
    .max(10000, 'Requirements must be under 10000 characters'),
  budget: z
    .string()
    .optional()
    .refine(
      (v) => !v || (!isNaN(Number(v)) && Number(v) > 0),
      'Budget must be a positive number',
    ),
  deadline: z
    .string()
    .optional()
    .refine((v) => {
      if (!v) return true
      const date = new Date(v)
      return date > new Date()
    }, 'Deadline must be in the future'),
})

export type TenderFormValues = z.infer<typeof tenderSchema>

const CATEGORY_OPTIONS = [
  'IT & Software',
  'Construction & Infrastructure',
  'Professional Services',
  'Goods & Supplies',
  'Marketing & Communications',
  'Facilities Management',
  'Logistics & Transport',
  'Healthcare & Medical',
  'Training & Education',
  'Other',
]

interface TenderFormProps {
  defaultValues?: Partial<TenderFormValues>
  onSubmit: (values: TenderFormValues) => Promise<void>
  submitLabel?: string
  isLoading?: boolean
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="mt-1.5 text-xs text-red-600" role="alert">
      {message}
    </p>
  )
}

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
    </label>
  )
}

const inputClass = (hasError: boolean) =>
  `w-full px-3 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors duration-150
  focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
  ${hasError ? 'border-red-400 focus:ring-red-400/30 focus:border-red-400' : 'border-slate-300 hover:border-slate-400'}`

export function TenderForm({
  defaultValues,
  onSubmit,
  submitLabel = 'Save Tender',
  isLoading = false,
}: TenderFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TenderFormValues>({
    resolver: zodResolver(tenderSchema),
    defaultValues: defaultValues ?? {},
  })

  const submitting = isSubmitting || isLoading

  // Today + 1 day as the minimum date for deadline input
  const minDeadline = new Date()
  minDeadline.setDate(minDeadline.getDate() + 1)
  const minDeadlineStr = minDeadline.toISOString().split('T')[0]

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {/* Title */}
      <div>
        <Label htmlFor="title" required>Tender title</Label>
        <input
          id="title"
          type="text"
          placeholder="e.g. Supply of office furniture — 2026"
          className={inputClass(!!errors.title)}
          {...register('title')}
        />
        <FieldError message={errors.title?.message} />
      </div>

      {/* Category */}
      <div>
        <Label htmlFor="category" required>Category</Label>
        <select
          id="category"
          className={inputClass(!!errors.category)}
          {...register('category')}
        >
          <option value="">Select a category…</option>
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <FieldError message={errors.category?.message} />
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description" required>Description</Label>
        <textarea
          id="description"
          rows={4}
          placeholder="Describe what you need and the context of this tender…"
          className={`${inputClass(!!errors.description)} resize-y min-h-[96px]`}
          {...register('description')}
        />
        <FieldError message={errors.description?.message} />
      </div>

      {/* Requirements */}
      <div>
        <Label htmlFor="requirements" required>Requirements</Label>
        <textarea
          id="requirements"
          rows={5}
          placeholder="List specific technical, legal, or quality requirements for submissions…"
          className={`${inputClass(!!errors.requirements)} resize-y min-h-[120px]`}
          {...register('requirements')}
        />
        <FieldError message={errors.requirements?.message} />
      </div>

      {/* Budget + Deadline row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <Label htmlFor="budget">Budget (optional)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" aria-hidden="true">
              $
            </span>
            <input
              id="budget"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              className={`${inputClass(!!errors.budget)} pl-7`}
              {...register('budget')}
            />
          </div>
          <FieldError message={errors.budget?.message} />
        </div>

        <div>
          <Label htmlFor="deadline">Deadline (optional)</Label>
          <input
            id="deadline"
            type="date"
            min={minDeadlineStr}
            className={inputClass(!!errors.deadline)}
            {...register('deadline')}
          />
          <FieldError message={errors.deadline?.message} />
        </div>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-500 hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors duration-150 shadow-sm"
        >
          {submitting && (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          )}
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
