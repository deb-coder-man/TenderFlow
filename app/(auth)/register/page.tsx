'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { signIn } from 'next-auth/react'
import { toast } from 'sonner'
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react'

const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Full name is required')
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name must be under 80 characters'),
    organizationName: z
      .string()
      .min(1, 'Organization name is required')
      .min(2, 'Organization name must be at least 2 characters')
      .max(120, 'Organization name must be under 120 characters'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be under 72 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    tosAccepted: z.boolean().refine((v) => v === true, {
      message: 'You must accept the Terms of Service to create an account.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

type FieldName = keyof RegisterFormValues

const fields: Array<{
  name: FieldName
  label: string
  type: string
  placeholder: string
  autoComplete: string
}> = [
  {
    name: 'name',
    label: 'Full name',
    type: 'text',
    placeholder: 'Jane Smith',
    autoComplete: 'name',
  },
  {
    name: 'organizationName',
    label: 'Organization name',
    type: 'text',
    placeholder: 'Acme Corp',
    autoComplete: 'organization',
  },
  {
    name: 'email',
    label: 'Work email',
    type: 'email',
    placeholder: 'jane@acme.com',
    autoComplete: 'email',
  },
]

export default function RegisterPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(values: RegisterFormValues) {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          organizationName: values.organizationName,
          email: values.email,
          password: values.password,
          tosAccepted: values.tosAccepted,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error ?? 'Registration failed. Please try again.')
        return
      }

      // Auto sign-in after successful registration
      const signInResult = await signIn('credentials', {
        email: values.email,
        password: values.password,
        redirect: false,
      })

      if (signInResult?.error) {
        toast.success('Account created! Please sign in.')
        router.push('/login')
        return
      }

      toast.success('Account created! Welcome to TenderFlow.')
      router.push('/dashboard')
      router.refresh()
    } catch {
      toast.error('Something went wrong. Please try again.')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Create your account</h1>
        <p className="text-sm text-slate-500">
          Start your 14-day free trial — no credit card required.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Text fields */}
        {fields.map((field) => (
          <div key={field.name}>
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              {field.label}
            </label>
            <input
              id={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              className={`w-full px-3 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors duration-150
                focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
                ${errors[field.name]
                  ? 'border-red-400 focus:ring-red-400/30 focus:border-red-400'
                  : 'border-slate-300 hover:border-slate-400'
                }`}
              {...register(field.name)}
            />
            {errors[field.name] && (
              <p className="mt-1.5 text-xs text-red-600" role="alert">
                {errors[field.name]?.message}
              </p>
            )}
          </div>
        ))}

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Min. 8 chars, 1 uppercase, 1 number"
              className={`w-full px-3 py-2.5 pr-10 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors duration-150
                focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
                ${errors.password
                  ? 'border-red-400 focus:ring-red-400/30 focus:border-red-400'
                  : 'border-slate-300 hover:border-slate-400'
                }`}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs text-red-600" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Confirm password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat your password"
              className={`w-full px-3 py-2.5 pr-10 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors duration-150
                focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
                ${errors.confirmPassword
                  ? 'border-red-400 focus:ring-red-400/30 focus:border-red-400'
                  : 'border-slate-300 hover:border-slate-400'
                }`}
              {...register('confirmPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-red-600" role="alert">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* ToS acceptance — required for GDPR Art. 7 demonstrable consent */}
        <div>
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-primary-500 focus:ring-primary-500/30 flex-shrink-0"
              {...register('tosAccepted')}
            />
            <span className="text-xs text-slate-500 leading-relaxed">
              I agree to the{' '}
              <Link href="/terms" target="_blank" className="text-primary-500 hover:underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy" target="_blank" className="text-primary-500 hover:underline">
                Privacy Policy
              </Link>
              . Required to create an account.
            </span>
          </label>
          {errors.tosAccepted && (
            <p className="mt-1.5 text-xs text-red-600" role="alert">
              {errors.tosAccepted.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-500 hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors duration-150 shadow-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            <>
              <UserPlus size={16} aria-hidden="true" />
              Create free account
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-primary-500 hover:text-primary-hover font-semibold transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
