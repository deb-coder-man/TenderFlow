import { NextRequest, NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { auth } from "@/lib/auth";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_CONTENT_TYPE = "application/pdf";

// ---------------------------------------------------------------------------
// POST /api/upload
// Client-side upload handler for Vercel Blob.
// The browser calls this endpoint to obtain a signed upload token, then
// uploads directly to Vercel Blob. The server never streams the file bytes.
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,

      // Called before the browser is issued an upload token.
      // Validate file type and size; throw to reject the upload.
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        // Enforce PDF-only constraint
        const lowerPath = pathname.toLowerCase();
        if (!lowerPath.endsWith(".pdf")) {
          throw new Error("Only PDF files are accepted.");
        }

        return {
          allowedContentTypes: [ALLOWED_CONTENT_TYPE],
          maximumSizeInBytes: MAX_BYTES,
          // Scope blobs under the uploading user's id for organisational clarity
          tokenPayload: JSON.stringify({
            userId: session.user.id,
            clientPayload,
          }),
        };
      },

      // Called after Vercel Blob confirms a successful upload.
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        // tokenPayload carries the userId we embedded above — available here
        // for any post-upload book-keeping (e.g., linking blob to a DB record).
        try {
          const payload = tokenPayload
            ? (JSON.parse(tokenPayload) as { userId: string })
            : null;
          console.info(
            `[upload] Blob stored: url=${blob.url} userId=${payload?.userId ?? "unknown"}`
          );
        } catch {
          // Non-critical; the upload itself succeeded.
        }
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    const isClientError =
      message.includes("Only PDF") || message.includes("accepted");

    return NextResponse.json(
      { error: message },
      { status: isClientError ? 400 : 500 }
    );
  }
}
