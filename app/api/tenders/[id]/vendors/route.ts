import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const addVendorsSchema = z.object({
  vendorIds: z
    .array(z.string().cuid("Each vendorId must be a valid CUID"))
    .min(1, "At least one vendorId is required"),
});

// ---------------------------------------------------------------------------
// POST /api/tenders/[id]/vendors
// Add one or more vendors to a tender (creates TenderVendor invite records).
// Each new TenderVendor gets a unique responseToken (cuid default from schema).
// ---------------------------------------------------------------------------

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: tenderId } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = addVendorsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { vendorIds } = parsed.data;

  try {
    // Verify tender exists and belongs to the current user
    const tender = await prisma.tender.findFirst({
      where: { id: tenderId, userId: session.user.id },
      select: { id: true },
    });

    if (!tender) {
      return NextResponse.json({ error: "Tender not found." }, { status: 404 });
    }

    // Verify every supplied vendorId belongs to the current user
    const ownedVendors = await prisma.vendor.findMany({
      where: {
        id: { in: vendorIds },
        userId: session.user.id,
      },
      select: { id: true },
    });

    const ownedIds = new Set(ownedVendors.map((v) => v.id));
    const invalidIds = vendorIds.filter((vid) => !ownedIds.has(vid));

    if (invalidIds.length > 0) {
      return NextResponse.json(
        {
          error: "One or more vendor IDs are invalid or do not belong to you.",
          invalidIds,
        },
        { status: 422 }
      );
    }

    // Find which (tender, vendor) pairs already exist
    const existing = await prisma.tenderVendor.findMany({
      where: {
        tenderId,
        vendorId: { in: vendorIds },
      },
      select: { vendorId: true },
    });

    const alreadyAddedIds = new Set(existing.map((tv) => tv.vendorId));
    const newVendorIds = vendorIds.filter((vid) => !alreadyAddedIds.has(vid));

    // Bulk-create new TenderVendor records; responseToken is auto-generated
    // by the @default(cuid()) on the Prisma model field.
    if (newVendorIds.length > 0) {
      await prisma.tenderVendor.createMany({
        data: newVendorIds.map((vendorId) => ({
          tenderId,
          vendorId,
        })),
        skipDuplicates: true,
      });
    }

    return NextResponse.json(
      {
        data: {
          added: newVendorIds.length,
          alreadyAdded: alreadyAddedIds.size,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/tenders/[id]/vendors] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
