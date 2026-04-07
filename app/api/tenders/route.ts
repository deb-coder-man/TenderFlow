import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createTender, getTendersByUser } from "@/lib/data/tenders";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createTenderSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required").max(100),
  requirements: z.string().min(1, "Requirements are required"),
  budget: z.number().positive("Budget must be positive").optional(),
  deadline: z
    .string()
    .datetime({ message: "Deadline must be a valid ISO datetime" })
    .optional(),
  pdfUrl: z.string().url("pdfUrl must be a valid URL").optional(),
});

// ---------------------------------------------------------------------------
// POST /api/tenders — create a tender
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

  const parsed = createTenderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { title, description, category, requirements, budget, deadline } =
    parsed.data;

  try {
    const tender = await createTender({
      title,
      description,
      category,
      requirements,
      budget: budget ?? null,
      deadline: deadline ? new Date(deadline) : null,
      userId: session.user.id,
    });

    return NextResponse.json({ tender }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/tenders] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// GET /api/tenders — list tenders for the authenticated user
// ---------------------------------------------------------------------------

export async function GET(_request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const tenders = await getTendersByUser(session.user.id);
    return NextResponse.json({ data: tenders }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/tenders] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
