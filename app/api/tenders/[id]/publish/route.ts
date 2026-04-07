import { NextRequest, NextResponse } from "next/server";
import { TenderStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { getTenderById, updateTenderStatus } from "@/lib/data/tenders";
import { captureServerEvent } from "@/lib/posthog/server";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(_request: NextRequest, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Fetch current tender to verify ownership and check it is still DRAFT
  const existing = await getTenderById(id, session.user.id);
  if (!existing) {
    return NextResponse.json(
      { error: "Tender not found." },
      { status: 404 }
    );
  }

  if (existing.status !== TenderStatus.DRAFT) {
    return NextResponse.json(
      { error: `Tender is already ${existing.status.toLowerCase()}. Only DRAFT tenders can be published.` },
      { status: 409 }
    );
  }

  const tender = await updateTenderStatus(id, TenderStatus.ACTIVE, session.user.id);

  await captureServerEvent(session.user.id, 'tender_published', { tenderId: id });

  return NextResponse.json({ tender }, { status: 200 });
}
