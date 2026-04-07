import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBidByToken, createBid } from "@/lib/data/bids";
import { bidRatelimit, getClientIp } from "@/lib/ratelimit";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const submitBidSchema = z.object({
  quotedPrice: z
    .number({ required_error: "quotedPrice is required" })
    .positive("quotedPrice must be a positive number"),
  notes: z.string().max(2000).optional(),
  pdfUrl: z.string().url("pdfUrl must be a valid URL").optional(),
});

// ---------------------------------------------------------------------------
// GET /api/bid/[token]
// Public — returns tender + vendor context for the bid form
// ---------------------------------------------------------------------------

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const record = await getBidByToken(token);

  if (!record) {
    return NextResponse.json(
      { error: "Bid link not found." },
      { status: 404 }
    );
  }

  const { tender, vendor } = record;

  // Treat past-deadline tenders as expired (410 Gone)
  if (tender.deadline && new Date(tender.deadline) < new Date()) {
    return NextResponse.json(
      { error: "This bid link has expired — the tender deadline has passed." },
      { status: 410 }
    );
  }

  // Prevent submissions to non-active tenders
  if (tender.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "This tender is no longer accepting bids." },
      { status: 410 }
    );
  }

  return NextResponse.json({
    tender: {
      id: tender.id,
      title: tender.title,
      description: tender.description,
      category: tender.category,
      requirements: tender.requirements,
      budget: tender.budget,
      deadline: tender.deadline,
      status: tender.status,
    },
    vendor: {
      id: vendor.id,
      name: vendor.name,
      email: vendor.email,
    },
  });
}

// ---------------------------------------------------------------------------
// POST /api/bid/[token]
// Public — submit a bid. Rate limited per IP.
// ---------------------------------------------------------------------------

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  // Rate limiting — checked before any DB work
  const ip = getClientIp(request);
  const { success, limit, remaining, reset } = await bidRatelimit.limit(ip);

  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment before trying again." },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": String(limit),
          "X-RateLimit-Remaining": String(remaining),
          "X-RateLimit-Reset": String(reset),
          "Retry-After": String(Math.ceil((reset - Date.now()) / 1000)),
        },
      }
    );
  }

  const { token } = await params;

  const record = await getBidByToken(token);

  if (!record) {
    return NextResponse.json(
      { error: "Bid link not found." },
      { status: 404 }
    );
  }

  const { tender, vendor } = record;

  if (tender.deadline && new Date(tender.deadline) < new Date()) {
    return NextResponse.json(
      { error: "This bid link has expired — the tender deadline has passed." },
      { status: 410 }
    );
  }

  if (tender.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "This tender is no longer accepting bids." },
      { status: 410 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const parsed = submitBidSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { quotedPrice, notes, pdfUrl } = parsed.data;

  try {
    const bid = await createBid({
      tenderId: tender.id,
      vendorId: vendor.id,
      quotedPrice,
      notes: notes ?? null,
      pdfUrl: pdfUrl ?? null,
    });

    return NextResponse.json(
      {
        message: "Your bid has been submitted successfully.",
        submittedAt: bid.submittedAt,
      },
      { status: 201 }
    );
  } catch (error) {
    // Prisma unique constraint violation — bid already submitted
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "You have already submitted a bid for this tender." },
        { status: 409 }
      );
    }

    console.error("[bid/[token] POST] Unexpected error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
