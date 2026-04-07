import { TenderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CreateTenderInput {
  title: string;
  description: string;
  category: string;
  requirements: string;
  budget?: number | null;
  deadline?: Date | null;
  userId: string;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Returns all tenders owned by the given user, ordered newest-first.
 * Never returns tenders belonging to other users.
 */
export async function getTendersByUser(userId: string) {
  return prisma.tender.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      budget: true,
      deadline: true,
      createdAt: true,
      _count: {
        select: { bids: true, tenderVendors: true },
      },
    },
  });
}

/**
 * Returns a single tender with full detail, including related bids and
 * invited vendors. Returns null if the tender does not exist or belongs
 * to a different user (prevents cross-user data leakage).
 */
export async function getTenderById(id: string, userId: string) {
  return prisma.tender.findFirst({
    where: { id, userId },
    include: {
      user: {
        select: { organizationName: true, name: true },
      },
      tenderVendors: {
        include: {
          vendor: {
            select: {
              id: true,
              name: true,
              email: true,
              country: true,
              categoryTags: true,
            },
          },
        },
      },
      bids: {
        include: {
          vendor: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { quotedPrice: "asc" },
      },
    },
  });
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

/** Creates a new tender draft owned by the given user. */
export async function createTender(data: CreateTenderInput) {
  return prisma.tender.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      requirements: data.requirements,
      budget: data.budget ?? null,
      deadline: data.deadline ?? null,
      userId: data.userId,
      status: TenderStatus.DRAFT,
    },
  });
}

/**
 * Updates the status of a tender.
 * Scoped to userId — a user cannot change the status of another user's tender.
 *
 * Returns null if the tender was not found or the userId does not match.
 */
export async function updateTenderStatus(
  id: string,
  status: TenderStatus,
  userId: string
) {
  // Verify ownership before mutating
  const tender = await prisma.tender.findFirst({ where: { id, userId } });
  if (!tender) return null;

  return prisma.tender.update({
    where: { id },
    data: { status },
  });
}
