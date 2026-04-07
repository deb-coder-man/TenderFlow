import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { captureServerEvent } from '@/lib/posthog/server'

const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(80),
  organizationName: z
    .string()
    .min(2, 'Organization name must be at least 2 characters')
    .max(120),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  tosAccepted: z.boolean().refine((v) => v === true, {
    message: 'You must accept the Terms of Service to create an account.',
  }),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)

    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return NextResponse.json(
        { error: firstError?.message ?? 'Invalid input' },
        { status: 400 },
      )
    }

    const { name, organizationName, email, password } = parsed.data
    const tosAcceptedAt = new Date()

    // Check for existing user
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 },
      )
    }

    // Hash password (bcrypt cost factor 12)
    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name,
        organizationName,
        email: email.toLowerCase(),
        passwordHash,
        tosAcceptedAt,
        tosVersion: '1.0',
      },
      select: {
        id: true,
        name: true,
        email: true,
        organizationName: true,
      },
    })

    await captureServerEvent(user.id, 'user_signed_up', {
      organizationName: user.organizationName,
      plan: 'starter',
    })

    return NextResponse.json(
      { user },
      { status: 201 },
    )
  } catch (error) {
    console.error('[POST /api/auth/register]', error)
    return NextResponse.json(
      { error: 'Internal server error. Please try again.' },
      { status: 500 },
    )
  }
}
