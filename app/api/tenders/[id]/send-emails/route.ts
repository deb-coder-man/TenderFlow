import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { auth } from "@/lib/auth";
import { getTenderById } from "@/lib/data/tenders";
import { generateInvitationEmail } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";

export const maxDuration = 60;

const resend = new Resend(env.RESEND_API_KEY);

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const userId = session.user.id;

  // Verify tender exists and belongs to the authenticated user
  const tender = await getTenderById(id, userId);
  if (!tender) {
    return NextResponse.json({ error: "Tender not found." }, { status: 404 });
  }

  // Only ACTIVE tenders should have invitations sent
  if (tender.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "Invitations can only be sent for ACTIVE tenders." },
      { status: 409 }
    );
  }

  // Fetch TenderVendors that have not yet been invited
  const uninvited = await prisma.tenderVendor.findMany({
    where: {
      tenderId: id,
      invitedAt: null,
    },
    include: {
      vendor: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (uninvited.length === 0) {
    return NextResponse.json({
      sent: 0,
      failed: 0,
      message: "All vendors have already been invited.",
    });
  }

  const results = await Promise.allSettled(
    uninvited.map(async (tv) => {
      const bidUrl = `${env.NEXT_PUBLIC_APP_URL}/bid/${tv.responseToken}`;

      const { subject, body } = await generateInvitationEmail({
        tenderTitle: tender.title,
        tenderDescription: tender.description,
        tenderCategory: tender.category,
        deadline: tender.deadline?.toISOString() ?? null,
        budget: tender.budget ? String(tender.budget) : null,
        vendorName: tv.vendor.name,
        organizationName: tender.user.organizationName,
        bidUrl,
      });

      await resend.emails.send({
        from: env.RESEND_FROM_EMAIL,
        to: tv.vendor.email,
        subject,
        text: body,
      });

      // Mark as invited only after a successful send
      await prisma.tenderVendor.update({
        where: {
          tenderId_vendorId: {
            tenderId: id,
            vendorId: tv.vendor.id,
          },
        },
        data: { invitedAt: new Date() },
      });
    })
  );

  const sent = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;

  // Log failures for observability (Sentry integration comes in Sprint 7)
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(
        `[send-emails] Failed to invite vendor for TenderVendor index ${i}:`,
        r.reason
      );
    }
  });

  return NextResponse.json({
    sent,
    failed,
    message: `${sent} invitation(s) sent, ${failed} failed.`,
  });
}
