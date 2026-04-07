import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getTenderById } from "@/lib/data/tenders";
import { prisma } from "@/lib/prisma";
import { TenderStatus } from "@prisma/client";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const updateTenderSchema = z
  .object({
    title: z.string().min(1).max(255).optional(),
    description: z.string().min(1).optional(),
    category: z.string().min(1).max(100).optional(),
    requirements: z.string().min(1).optional(),
    budget: z.number().positive("Budget must be positive").nullable().optional(),
    deadline: z
      .string()
      .datetime({ message: "Deadline must be a valid ISO datetime" })
      .nullable()
      .optional(),
    pdfUrl: z.string().url("pdfUrl must be a valid URL").nullable().optional(),
    // Allow status transitions via PATCH
    status: z.nativeEnum(TenderStatus).optional(),
  })
  .strict();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function resolveParams(params: Promise<{ id: string }> | { id: string }) {
  return "then" in params ? await params : params;
}

// ---------------------------------------------------------------------------
// GET /api/tenders/[id]
// ---------------------------------------------------------------------------

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await resolveParams(params);

  try {
    const tender = await getTenderById(id, session.user.id);
    if (!tender) {
      return NextResponse.json({ error: "Tender not found." }, { status: 404 });
    }
    return NextResponse.json({ data: tender }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/tenders/[id]] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// PATCH /api/tenders/[id]
// Most fields are restricted to DRAFT status. Status transitions are always
// allowed so the caller can move a tender from DRAFT → ACTIVE, etc.
// ---------------------------------------------------------------------------

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await resolveParams(params);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateTenderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  try {
    const existing = await prisma.tender.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Tender not found." }, { status: 404 });
    }

    const { status, ...contentFields } = parsed.data;

    // Content fields (title, description, etc.) may only be changed in DRAFT.
    const hasContentChanges = Object.keys(contentFields).length > 0;
    if (hasContentChanges && existing.status !== TenderStatus.DRAFT) {
      return NextResponse.json(
        {
          error:
            "Only DRAFT tenders can have their content edited. Use status transitions to manage the tender lifecycle.",
        },
        { status: 409 }
      );
    }

    const updateData: Record<string, unknown> = { ...contentFields };
    if (contentFields.deadline !== undefined) {
      updateData.deadline =
        contentFields.deadline ? new Date(contentFields.deadline) : null;
    }
    if (status !== undefined) {
      updateData.status = status;
    }

    const updated = await prisma.tender.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ data: updated }, { status: 200 });
  } catch (error) {
    console.error("[PATCH /api/tenders/[id]] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE /api/tenders/[id]
// Only DRAFT tenders may be deleted.
// ---------------------------------------------------------------------------

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await resolveParams(params);

  try {
    const existing = await prisma.tender.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Tender not found." }, { status: 404 });
    }

    if (existing.status !== TenderStatus.DRAFT) {
      return NextResponse.json(
        { error: "Only DRAFT tenders can be deleted." },
        { status: 409 }
      );
    }

    await prisma.tender.delete({ where: { id } });

    return NextResponse.json(
      { data: { deleted: true } },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/tenders/[id]] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
