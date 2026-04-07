import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";

export const maxDuration = 60;

const resend = new Resend(env.RESEND_API_KEY);

/**
 * POST /api/reminders/check
 *
 * Invoked by a Vercel Cron job. Finds all active tenders whose deadline
 * falls within the next 48 hours, then sends reminder emails to any
 * invited vendor who has not yet submitted a bid and has not already
 * received a reminder.
 *
 * Cron schedule (add to vercel.json):
 * { "path": "/api/reminders/check", "schedule": "0 8 * * *" }
 *
 * Authentication: Bearer token via CRON_SECRET header.
 */
export async function POST(request: NextRequest) {
  // Verify this request originates from the authorised cron caller
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const fortyEightHoursFromNow = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  // Find active tenders with a deadline within the next 48 hours
  const urgentTenders = await prisma.tender.findMany({
    where: {
      status: "ACTIVE",
      deadline: {
        gte: now,
        lte: fortyEightHoursFromNow,
      },
    },
    include: {
      user: {
        select: { organizationName: true },
      },
      tenderVendors: {
        where: {
          invitedAt: { not: null }, // Only vendors who were actually invited
          reminderSentAt: null,     // Haven't received a reminder yet
        },
        include: {
          vendor: {
            select: { id: true, name: true, email: true },
          },
          bids: {
            // Exists relation: filter out vendors who already bid
            select: { tenderId: true },
          },
        },
      },
    },
  });

  let sent = 0;
  let failed = 0;

  for (const tender of urgentTenders) {
    // Only remind vendors who have not yet submitted a bid
    const pendingVendors = tender.tenderVendors.filter(
      (tv) => tv.bids.length === 0
    );

    const results = await Promise.allSettled(
      pendingVendors.map(async (tv) => {
        const bidUrl = `${env.NEXT_PUBLIC_APP_URL}/bid/${tv.responseToken}`;
        const deadline = tender.deadline
          ? tender.deadline.toLocaleDateString("en-AU", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : "soon";

        const subject = `Reminder: ${tender.title} closes ${deadline}`;
        const body = [
          `Dear ${tv.vendor.name},`,
          "",
          `This is a reminder that the tender "${tender.title}" from ${tender.user.organizationName} closes on ${deadline}.`,
          "",
          "You have not yet submitted a bid. If you intend to participate, please do so before the deadline:",
          "",
          bidUrl,
          "",
          "If you have any questions, please reply to this email.",
          "",
          `Kind regards,`,
          `${tender.user.organizationName} Procurement Team`,
        ].join("\n");

        await resend.emails.send({
          from: env.RESEND_FROM_EMAIL,
          to: tv.vendor.email,
          subject,
          text: body,
        });

        // Mark reminder as sent
        await prisma.tenderVendor.update({
          where: {
            tenderId_vendorId: {
              tenderId: tender.id,
              vendorId: tv.vendor.id,
            },
          },
          data: { reminderSentAt: new Date() },
        });
      })
    );

    results.forEach((r, i) => {
      if (r.status === "fulfilled") {
        sent++;
      } else {
        failed++;
        console.error(
          `[reminders/check] Failed to send reminder for tender ${tender.id}, vendor index ${i}:`,
          r.reason
        );
      }
    });
  }

  return NextResponse.json({
    tendersChecked: urgentTenders.length,
    sent,
    failed,
    message: `${sent} reminder(s) sent, ${failed} failed across ${urgentTenders.length} urgent tender(s).`,
  });
}
