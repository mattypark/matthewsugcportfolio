import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

import type { PlatformId } from "@/data/kit";

/**
 * Screenshot ingest: read a native analytics screenshot and pull the numbers out.
 *
 * The key is never read from disk here — only from process.env, which Next
 * populates from .env.local. Without it the caller still saves the upload and
 * reports that parsing was unavailable, so the route never fails on config.
 */

const PLATFORMS = [
  "tiktok",
  "instagram",
  "youtube",
  "x",
  "linkedin",
] as const satisfies readonly PlatformId[];

const ReadingSchema = z.object({
  platform: z.enum(PLATFORMS),
  followers: z.number().nullable(),
  views: z.number().nullable(),
  engagementRate: z.number().nullable(),
  /** The date the analytics screen itself shows, not the file's mtime. */
  periodEnd: z.string().nullable(),
  /** Low when the screenshot is cropped, blurry, or ambiguous. */
  confidence: z.enum(["high", "medium", "low"]),
  notes: z.string(),
});

export type Reading = z.infer<typeof ReadingSchema>;

const SYSTEM = `You read creator analytics screenshots and return the numbers exactly as shown.

Rules:
- Report only figures you can actually read. Anything obscured, cropped, or inferred is null.
- Expand abbreviated counts to integers: 16.6K -> 16600, 1.2M -> 1200000.
- engagementRate is a percentage as a number: 8.4 means 8.4%.
- periodEnd is the last date the screen covers, as YYYY-MM-DD. Null if no date is visible.
- Never estimate. A wrong number here ends up in front of a brand.`;

export type VisionResult =
  | { ok: true; reading: Reading }
  | { ok: false; reason: string };

export async function readScreenshot(
  bytes: Buffer,
  mediaType: "image/png" | "image/jpeg" | "image/webp" | "image/gif",
): Promise<VisionResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      ok: false,
      reason:
        "Parse unavailable — ANTHROPIC_API_KEY is not set. The upload was saved.",
    };
  }

  const client = new Anthropic();

  try {
    const response = await client.messages.parse({
      model: "claude-opus-5",
      max_tokens: 4096,
      system: SYSTEM,
      output_config: {
        effort: "low",
        format: zodOutputFormat(ReadingSchema),
      },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: bytes.toString("base64"),
              },
            },
            {
              type: "text",
              text: "Read this analytics screenshot. Which platform is it, and what does it show?",
            },
          ],
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      return { ok: false, reason: "The model declined to read this image." };
    }
    if (!response.parsed_output) {
      return { ok: false, reason: "The model returned no structured reading." };
    }

    return { ok: true, reading: response.parsed_output };
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return { ok: false, reason: "ANTHROPIC_API_KEY was rejected." };
    }
    if (error instanceof Anthropic.RateLimitError) {
      return { ok: false, reason: "Rate limited — try again shortly." };
    }
    // The upload is already on disk; surface the detail rather than swallowing it.
    console.error("[vision] parse failed:", error);
    return {
      ok: false,
      reason: error instanceof Error ? error.message : "Unknown parse failure",
    };
  }
}
