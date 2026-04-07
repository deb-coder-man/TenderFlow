import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { upsertVendors } from "@/lib/data/vendors";

// ---------------------------------------------------------------------------
// Schema — mirrors what CSVImportModal sends as pre-parsed JSON
// ---------------------------------------------------------------------------

const vendorRowSchema = z.object({
  name: z.string().min(1, "name is required"),
  email: z.string().email("invalid email"),
  phone: z.string().nullable().optional(),
  country: z.string().nullable().optional(),
  website: z.union([z.string().url(), z.literal(""), z.null()]).optional(),
  categoryTags: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
  yearsInBusiness: z.number().int().nonnegative().nullable().optional(),
  notes: z.string().nullable().optional(),
});

const bodySchema = z.object({
  vendors: z.array(z.unknown()).min(1, "vendors array is required"),
});

// ---------------------------------------------------------------------------
// Route handler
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
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const parsedBody = bodySchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "vendors array is required", details: parsedBody.error.flatten() },
      { status: 400 }
    );
  }

  const rawVendors = parsedBody.data.vendors;
  const errors: Array<{ row: number; reason: string }> = [];
  const validVendors: z.infer<typeof vendorRowSchema>[] = [];

  for (let i = 0; i < rawVendors.length; i++) {
    const result = vendorRowSchema.safeParse(rawVendors[i]);
    if (result.success) {
      validVendors.push(result.data);
    } else {
      const reasons = result.error.errors
        .map((e) => `${e.path.join(".")}: ${e.message}`)
        .join("; ");
      errors.push({ row: i + 2, reason: reasons }); // +2 accounts for header row
    }
  }

  if (validVendors.length === 0) {
    return NextResponse.json(
      {
        summary: { imported: 0, skipped: 0, errors },
        message: "No valid vendor rows found.",
      },
      { status: 422 }
    );
  }

  const vendorInputs = validVendors.map((v) => ({
    name: v.name,
    email: v.email,
    phone: v.phone ?? null,
    address: null,
    country: v.country ?? null,
    website: v.website || null,
    categoryTags: v.categoryTags ?? [],
    certifications: v.certifications ?? [],
    yearsInBusiness: v.yearsInBusiness ?? null,
    notes: v.notes ?? null,
  }));

  const { imported, skipped } = await upsertVendors(vendorInputs, session.user.id);

  return NextResponse.json({
    summary: { imported, skipped, errors },
    message: `${imported} vendor(s) imported, ${skipped} skipped (duplicates), ${errors.length} row error(s).`,
  });
}
