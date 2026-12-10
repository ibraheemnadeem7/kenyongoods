import { NextResponse, type NextRequest } from "next/server";

import { supabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

// POST /api/ai/listing  { images: ["data:image/jpeg;base64,...", ...] }  ->  { suggestion }
// Photo-to-listing (docs/mvp.md 4.1): Claude looks at the photos and suggests the listing fields.
// The suggestion only pre-fills the form; nothing is published without the seller's confirm click.
// Errors return a status (not a crash) so the form falls back to filling it in by hand.
// Server only: ANTHROPIC_API_KEY never reaches the browser (CLAUDE.md rule 5).

const MODEL = "claude-haiku-4-5-20251001";
const CATEGORIES = ["books", "electronics", "furniture", "kitchen", "clothing", "sports"] as const;
const CONDITIONS = ["New", "Like new", "Good", "Worn"] as const;

export type Suggestion = {
  title: string;
  category: (typeof CATEGORIES)[number];
  condition: (typeof CONDITIONS)[number];
  price: number;
  description: string;
  course_code: string;
};

const schema = {
  type: "object",
  properties: {
    title: { type: "string" },
    category: { type: "string", enum: CATEGORIES },
    condition: { type: "string", enum: CONDITIONS },
    price: { type: "integer" },
    description: { type: "string" },
    course_code: { type: "string" },
  },
  required: ["title", "category", "condition", "price", "description", "course_code"],
  additionalProperties: false,
};

const SYSTEM = `You help Kenyon College students list used things for sale to other students before they move out.
Look at the photos of one item and fill in its listing.
- title: short and specific, what a student would search for. Include brand, size or edition if you can see it. At most 60 characters.
- category: the best fit from the list.
- condition: New (unused, packaging or tags), Like new (barely used), Good (normal wear), Worn (clear wear or flaws).
- price: a fair starting price in whole US dollars for a used item sold between students, usually 30 to 60 percent of new retail. At least 1.
- description: one or two plain sentences about what you can see: what's included, any flaws. No sales talk.
- course_code: only for textbooks where a course is clearly shown (like "MATH 111"); otherwise an empty string.
Never invent features or flaws you can't see.`;

const MAX_IMAGES = 4;
const MAX_CHARS = 2_000_000; // per image, about 1.5 MB of JPEG

export async function POST(request: NextRequest) {
  // Signed-in students only (each call costs a little). Development also allows the signed-out preview.
  if (process.env.NODE_ENV !== "development") {
    if (!supabaseConfigured) return NextResponse.json({ error: "signin" }, { status: 401 });
    const { data } = await (await createClient()).auth.getUser();
    if (!data.user) return NextResponse.json({ error: "signin" }, { status: 401 });
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as { images?: unknown } | null;
  const images = Array.isArray(body?.images) ? body.images.slice(0, MAX_IMAGES) : [];
  const parsed = images
    .filter((s): s is string => typeof s === "string" && s.length < MAX_CHARS)
    .map((s) => /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(s))
    .filter((m): m is RegExpExecArray => !!m);
  if (!parsed.length) return NextResponse.json({ error: "no_images" }, { status: 400 });

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      signal: AbortSignal.timeout(30_000),
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        system: SYSTEM,
        messages: [
          {
            role: "user",
            content: [
              ...parsed.map((m) => ({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } })),
              { type: "text", text: "Fill in the listing for this item." },
            ],
          },
        ],
        output_config: { format: { type: "json_schema", schema } },
      }),
    });
    if (!res.ok) {
      console.error("AI listing: Claude API error", res.status, (await res.text()).slice(0, 300));
      return NextResponse.json({ error: "model" }, { status: 502 });
    }
    const out = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = out.content?.find((c) => c.type === "text")?.text ?? "";
    const s = JSON.parse(text) as Suggestion;

    const suggestion: Suggestion = {
      title: String(s.title ?? "").slice(0, 80).trim(),
      category: CATEGORIES.includes(s.category) ? s.category : "furniture",
      condition: CONDITIONS.includes(s.condition) ? s.condition : "Good",
      price: Math.min(999, Math.max(1, Math.round(Number(s.price) || 1))),
      description: String(s.description ?? "").slice(0, 500).trim(),
      course_code: String(s.course_code ?? "").toUpperCase().slice(0, 12).trim(),
    };
    return NextResponse.json({ suggestion, model: MODEL });
  } catch (e) {
    console.error("AI listing: failed", e);
    return NextResponse.json({ error: "model" }, { status: 502 });
  }
}
