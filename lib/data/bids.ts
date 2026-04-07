import { prisma } from "@/lib/prisma";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CreateBidInput {
  tenderId: string;
  vendorId: string;
  quotedPrice: number;
  notes?: string | null;
  pdfUrl?: string | null;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Returns all bids for a tender, ordered by quoted price ascending.
 *
 * Verifies tender ownership before returning any bid data — a user cannot
 * read bids for a tender that belongs to someone else.
 *
 * Returns null if the tender is not found or userId does not match.
 */
export async function getBidsByTender(tenderId: string, userId: string) {
  // Ownership check — also validates the tender exists
  const tender = await prisma.tender.findFirst({
    where: { id: tenderId, userId },
    select: { id: true },
  });

  if (!tender) return null;

  return prisma.bid.findMany({
    where: { tenderId },
    orderBy: { quotedPrice: "asc" },
    include: {
      vendor: {
        select: {
          id: true,
          name: true,
          email: true,
          country: true,
          categoryTags: true,
          certifications: true,
          yearsInBusiness: true,
        },
      },
    },
  });
}

/**
 * Looks up the TenderVendor record by responseToken and returns the
 * associated tender and vendor data needed to render the public bid form.
 *
 * Used by both GET and POST handlers on /api/bid/[token].
 * Returns null if the token does not exist.
 */
export async function getBidByToken(token: string) {
  const tenderVendor = await prisma.tenderVendor.findUnique({
    where: { responseToken: token },
    include: {
      tender: {
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          requirements: true,
          budget: true,
          deadline: true,
          status: true,
          user: {
            select: { organizationName: true },
          },
        },
      },
      vendor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!tenderVendor) return null;

  return {
    tender: tenderVendor.tender,
    vendor: tenderVendor.vendor,
    responseToken: tenderVendor.responseToken,
  };
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

/**
 * Creates a bid record. The (tenderId, vendorId) unique constraint in the
 * schema prevents duplicate submissions — callers should handle the P2002
 * Prisma error for a user-friendly "already submitted" message.
 */
export async function createBid(data: CreateBidInput) {
  return prisma.bid.create({
    data: {
      tenderId: data.tenderId,
      vendorId: data.vendorId,
      quotedPrice: data.quotedPrice,
      notes: data.notes ?? null,
      pdfUrl: data.pdfUrl ?? null,
    },
    select: {
      tenderId: true,
      vendorId: true,
      quotedPrice: true,
      submittedAt: true,
    },
  });
}
