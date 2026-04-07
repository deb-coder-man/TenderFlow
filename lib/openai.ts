import OpenAI from "openai";
import { env } from "@/lib/env";

const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ParsedTenderFields {
  title: string;
  description: string;
  category: string;
  requirements: string;
  budget: number | null;
  deadline: string | null; // ISO 8601 date string or null
}

export interface InvitationEmailContext {
  tenderTitle: string;
  tenderDescription: string;
  tenderCategory: string;
  deadline: string | null;
  budget: string | null;
  vendorName: string;
  organizationName: string;
  bidUrl: string;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
}

// ---------------------------------------------------------------------------
// parseTenderDocument
// ---------------------------------------------------------------------------

/**
 * Extracts structured tender fields from raw document text using gpt-4o
 * with JSON mode. Returns sensible fallback values if the AI call fails
 * so callers can still render a partially-populated form rather than
 * crashing the upload flow.
 */
export async function parseTenderDocument(
  text: string
): Promise<ParsedTenderFields> {
  const fallback: ParsedTenderFields = {
    title: "",
    description: "",
    category: "",
    requirements: "",
    budget: null,
    deadline: null,
  };

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      temperature: 0,
      messages: [
        {
          role: "system",
          content: `You are a procurement document parser. Extract tender information from the supplied text and return a single JSON object with these exact keys:
- title (string): the tender/RFQ/RFP title
- description (string): a concise summary of what is being procured (2-4 sentences)
- category (string): procurement category, e.g. "Construction & Fit-Out", "IT & Technology", "Professional Services"
- requirements (string): key vendor requirements and qualifications
- budget (number | null): total budget as a plain number with no currency symbol, or null if not stated
- deadline (string | null): closing date in ISO 8601 format (YYYY-MM-DDTHH:mm:ssZ), or null if not stated

Return only valid JSON. Do not add extra keys.`,
        },
        {
          role: "user",
          content: `Extract tender details from this document:\n\n${text.slice(0, 12000)}`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<ParsedTenderFields>;

    return {
      title: typeof parsed.title === "string" ? parsed.title : fallback.title,
      description:
        typeof parsed.description === "string"
          ? parsed.description
          : fallback.description,
      category:
        typeof parsed.category === "string"
          ? parsed.category
          : fallback.category,
      requirements:
        typeof parsed.requirements === "string"
          ? parsed.requirements
          : fallback.requirements,
      budget:
        typeof parsed.budget === "number" ? parsed.budget : fallback.budget,
      deadline:
        typeof parsed.deadline === "string"
          ? parsed.deadline
          : fallback.deadline,
    };
  } catch (error) {
    console.error("[parseTenderDocument] OpenAI call failed:", error);
    return fallback;
  }
}

// ---------------------------------------------------------------------------
// generateInvitationEmail
// ---------------------------------------------------------------------------

/**
 * Generates a vendor invitation email for a specific tender using gpt-4o.
 * Returns a plain-text subject and HTML-ready body string.
 * Falls back to a generic template if the AI call fails so invitations
 * can still be sent even during an OpenAI outage.
 */
export async function generateInvitationEmail(
  context: InvitationEmailContext
): Promise<GeneratedEmail> {
  const fallback: GeneratedEmail = {
    subject: `Tender Invitation: ${context.tenderTitle}`,
    body: `Dear ${context.vendorName},\n\n${context.organizationName} invites you to submit a bid for the following tender:\n\nTitle: ${context.tenderTitle}\nCategory: ${context.tenderCategory}\n${context.deadline ? `Closing Date: ${context.deadline}\n` : ""}${context.budget ? `Estimated Budget: ${context.budget}\n` : ""}\nDescription:\n${context.tenderDescription}\n\nTo submit your bid, please visit:\n${context.bidUrl}\n\nIf you have any questions, please reply to this email.\n\nKind regards,\n${context.organizationName} Procurement Team`,
  };

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content: `You are a professional procurement communications writer. Write clear, direct invitation emails that respect vendors' time. Avoid jargon. Be concise. Return a JSON object with exactly two keys: "subject" (string) and "body" (string, plain text with \\n line breaks).`,
        },
        {
          role: "user",
          content: `Write a vendor invitation email with these details:
Organisation: ${context.organizationName}
Tender Title: ${context.tenderTitle}
Category: ${context.tenderCategory}
Description: ${context.tenderDescription}
Vendor Name: ${context.vendorName}
${context.deadline ? `Closing Date: ${context.deadline}` : ""}
${context.budget ? `Budget: ${context.budget}` : ""}
Bid Submission URL: ${context.bidUrl}

Keep the email under 200 words. Include the bid URL prominently. Do not use "leverage" or "streamline".`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<GeneratedEmail>;

    if (
      typeof parsed.subject !== "string" ||
      typeof parsed.body !== "string"
    ) {
      return fallback;
    }

    return { subject: parsed.subject, body: parsed.body };
  } catch (error) {
    console.error("[generateInvitationEmail] OpenAI call failed:", error);
    return fallback;
  }
}
