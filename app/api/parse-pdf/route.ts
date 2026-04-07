import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { parseTenderDocument } from "@/lib/openai";

export const maxDuration = 60;

const bodySchema = z.object({
  pdfUrl: z.string().url("pdfUrl must be a valid URL"),
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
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

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "pdfUrl is required" },
      { status: 400 }
    );
  }

  const { pdfUrl } = parsed.data;

  // Fetch the PDF from Vercel Blob storage
  let pdfBuffer: Buffer;
  try {
    const response = await fetch(pdfUrl);
    if (!response.ok) {
      return NextResponse.json(
        { error: "Could not fetch PDF from storage. Please try again." },
        { status: 502 }
      );
    }
    const arrayBuffer = await response.arrayBuffer();
    pdfBuffer = Buffer.from(arrayBuffer);
  } catch {
    return NextResponse.json(
      { error: "Failed to retrieve PDF from storage." },
      { status: 502 }
    );
  }

  // Extract text via pdf-parse.
  // Dynamic import required — add `serverExternalPackages: ['pdf-parse']` to next.config.js.
  let extractedText = "";
  try {
    const pdfParse = (await import("pdf-parse")).default;
    const result = await pdfParse(pdfBuffer);
    extractedText = result.text ?? "";
  } catch (err) {
    console.error("[parse-pdf] pdf-parse extraction failed:", err);
    return NextResponse.json(
      {
        error:
          "PDF text extraction failed. The file may be scanned or image-based. Please enter tender details manually.",
        fields: null,
      },
      { status: 422 }
    );
  }

  if (!extractedText.trim()) {
    return NextResponse.json(
      {
        error:
          "No readable text found in PDF. The file may be a scanned image. Please enter tender details manually.",
        fields: null,
      },
      { status: 422 }
    );
  }

  const fields = await parseTenderDocument(extractedText);

  return NextResponse.json({ fields });
}
