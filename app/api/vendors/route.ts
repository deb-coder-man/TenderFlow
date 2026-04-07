import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createVendor, getVendorsByUser } from "@/lib/data/vendors";
import { prisma } from "@/lib/prisma";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createVendorSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  email: z.string().email("Invalid email address"),
  phone: z.string().max(50).optional(),
  country: z.string().max(100).optional(),
  categoryTags: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
  yearsInBusiness: z
    .number()
    .int()
    .nonnegative("Must be a non-negative integer")
    .optional(),
});

// ---------------------------------------------------------------------------
// GET /api/vendors — list vendors for the authenticated user
// Supports optional ?search= and ?tag= query params
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const search = searchParams.get("search")?.trim();
  const tag = searchParams.get("tag")?.trim();

  try {
    // When no filters are applied use the shared data helper for consistency.
    // When filters are requested we build a targeted Prisma query.
    if (!search && !tag) {
      const vendors = await getVendorsByUser(session.user.id);
      return NextResponse.json({ data: vendors }, { status: 200 });
    }

    const vendors = await prisma.vendor.findMany({
      where: {
        userId: session.user.id,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(tag ? { categoryTags: { has: tag } } : {}),
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        country: true,
        categoryTags: true,
        certifications: true,
        yearsInBusiness: true,
        createdAt: true,
        _count: {
          select: { bids: true, tenderVendors: true },
        },
      },
    });

    return NextResponse.json({ data: vendors }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/vendors] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/vendors — create a single vendor
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createVendorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { name, email, phone, country, categoryTags, certifications, yearsInBusiness } =
    parsed.data;

  try {
    const vendor = await createVendor({
      name,
      email,
      phone: phone ?? null,
      country: country ?? null,
      categoryTags: categoryTags ?? [],
      certifications: certifications ?? [],
      yearsInBusiness: yearsInBusiness ?? null,
      userId: session.user.id,
    });

    return NextResponse.json({ data: vendor }, { status: 201 });
  } catch (error) {
    // Prisma unique constraint: (userId, email) already exists
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A vendor with this email address already exists." },
        { status: 409 }
      );
    }

    console.error("[POST /api/vendors] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
