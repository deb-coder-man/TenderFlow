import { prisma } from "@/lib/prisma";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CreateVendorInput {
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  country?: string | null;
  website?: string | null;
  categoryTags?: string[];
  certifications?: string[];
  yearsInBusiness?: number | null;
  notes?: string | null;
  userId: string;
}

export interface UpsertVendorInput {
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  country?: string | null;
  website?: string | null;
  categoryTags?: string[];
  certifications?: string[];
  yearsInBusiness?: number | null;
  notes?: string | null;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Returns all vendors owned by the given user, ordered by name.
 * Never returns vendors belonging to other users.
 */
export async function getVendorsByUser(userId: string) {
  return prisma.vendor.findMany({
    where: { userId },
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
}

/**
 * Returns a single vendor with full detail.
 * Returns null if the vendor does not exist or belongs to a different user.
 */
export async function getVendorById(id: string, userId: string) {
  return prisma.vendor.findFirst({
    where: { id, userId },
    include: {
      bids: {
        include: {
          tender: {
            select: { id: true, title: true, status: true },
          },
        },
        orderBy: { submittedAt: "desc" },
      },
      tenderVendors: {
        include: {
          tender: {
            select: { id: true, title: true, status: true, deadline: true },
          },
        },
        orderBy: { invitedAt: "desc" },
      },
    },
  });
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

/** Creates a new vendor owned by the given user. */
export async function createVendor(data: CreateVendorInput) {
  return prisma.vendor.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone ?? null,
      address: data.address ?? null,
      country: data.country ?? null,
      website: data.website ?? null,
      categoryTags: data.categoryTags ?? [],
      certifications: data.certifications ?? [],
      yearsInBusiness: data.yearsInBusiness ?? null,
      notes: data.notes ?? null,
      userId: data.userId,
    },
  });
}

/**
 * Upserts a batch of vendors for a given user.
 *
 * Duplicate detection uses the (userId, email) unique constraint defined
 * in the schema. Existing records are skipped rather than overwritten to
 * preserve any manual edits the user may have made.
 *
 * Returns a summary of imported and skipped counts.
 */
export async function upsertVendors(
  vendors: UpsertVendorInput[],
  userId: string
): Promise<{ imported: number; skipped: number }> {
  let imported = 0;
  let skipped = 0;

  // Process sequentially to avoid race conditions on the unique constraint
  for (const vendor of vendors) {
    try {
      await prisma.vendor.create({
        data: {
          name: vendor.name,
          email: vendor.email,
          phone: vendor.phone ?? null,
          address: vendor.address ?? null,
          country: vendor.country ?? null,
          website: vendor.website ?? null,
          categoryTags: vendor.categoryTags ?? [],
          certifications: vendor.certifications ?? [],
          yearsInBusiness: vendor.yearsInBusiness ?? null,
          notes: vendor.notes ?? null,
          userId,
        },
      });
      imported++;
    } catch (error) {
      // P2002 = unique constraint violation → duplicate (userId, email)
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: string }).code === "P2002"
      ) {
        skipped++;
      } else {
        throw error;
      }
    }
  }

  return { imported, skipped };
}
