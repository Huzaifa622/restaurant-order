import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { menuCategories, menuItems } from "@/db/schema";
import { eq } from "drizzle-orm";

const OLLAMA_URL = process.env.OLLAMA_API_URL ?? "https://ollama.com/v1";
const OLLAMA_KEY = process.env.OLLAMA_API_KEY ?? "";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "gpt-oss:120b";
const OCR_SPACE_API_KEY = process.env.OCR_SPACE_API_KEY ?? "K86632167988957";

const ALLOWED_TAGS = ["vegan", "vegetarian", "gluten-free", "dairy-free", "spicy", "nuts", "halal", "popular"];

const SYSTEM_PROMPT = `You are a restaurant menu parser. Extract all menu items from the provided menu content.

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation, just raw JSON):
{
  "categories": [
    {
      "name": "Category Name",
      "items": [
        {
          "name": "Item Name",
          "description": "Brief description or empty string",
          "price": 12.99,
          "dietaryTags": []
        }
      ]
    }
  ]
}

Rules:
- price must be a number (no $ signs, just the numeric value like 12.99)
- if price is not shown, use 0
- if no categories are visible, group all items under a category named "Menu"
- description should be 1-2 sentences max, or empty string ""
- dietaryTags must only use values from this list: ${ALLOWED_TAGS.join(", ")}
- return ONLY valid JSON — no markdown code blocks, no extra text`;

// Extract text from an image using OCR.space API
async function ocrSpaceExtract(buffer: Buffer): Promise<string> {
  const sharp = (await import("sharp")).default;

  // OCR.space free tier has a ~1 MB base64 limit.
  // Compress to JPEG first; if still over limit, compress harder.
  let compressed = await sharp(buffer)
    .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toBuffer();

  if (compressed.length > 700_000) {
    compressed = await sharp(compressed)
      .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 65 })
      .toBuffer();
  }

  const base64 = compressed.toString("base64");
  const dataUrl = `data:image/jpeg;base64,${base64}`;

  const form = new FormData();
  form.append("base64Image", dataUrl);
  form.append("language", "eng");
  form.append("OCREngine", "2");
  form.append("detectOrientation", "TRUE");
  form.append("scale", "TRUE");

  const res = await fetch("https://api.ocr.space/parse/image", {
    method: "POST",
    headers: { apikey: OCR_SPACE_API_KEY },
    body: form,
  });

  if (!res.ok) throw new Error(`OCR.space HTTP error: ${res.status}`);

  const data = await res.json() as {
    ParsedResults?: { ParsedText: string; FileParseExitCode: number }[];
    IsErroredOnProcessing?: boolean;
    ErrorMessage?: string[];
  };

  if (data.IsErroredOnProcessing) {
    throw new Error(`OCR failed: ${data.ErrorMessage?.join(", ")}`);
  }

  const text = data.ParsedResults?.[0]?.ParsedText?.trim() ?? "";
  if (!text) throw new Error("No text found in image");

  return text;
}

async function callAI(messages: object[]): Promise<{ ok: boolean; content?: string; error?: string; imageNotSupported?: boolean }> {
  const res = await fetch(`${OLLAMA_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: OLLAMA_KEY,
    },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages,
      temperature: 0.1,
      max_tokens: 4096,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("AI API error:", errText);

    // Detect image-not-supported error specifically
    const imageNotSupported =
      errText.includes("does not support image") ||
      errText.includes("image input") ||
      errText.includes("multimodal");

    return { ok: false, error: errText, imageNotSupported };
  }

  const data = await res.json() as { choices: { message: { content: string } }[] };
  const content = data.choices?.[0]?.message?.content ?? "";
  return { ok: true, content };
}

function parseAIResponse(raw: string) {
  // Strip markdown code fences if AI wrapped the JSON
  const jsonStr = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(jsonStr);
}

function sanitizeCategories(parsed: { categories: { name: string; items: { name: string; description: string; price: number; dietaryTags: string[] }[] }[] }) {
  return (parsed.categories ?? [])
    .map((cat) => ({
      name: String(cat.name || "Menu").trim(),
      items: (cat.items ?? [])
        .map((item) => ({
          name: String(item.name || "").trim(),
          description: String(item.description || "").trim(),
          price: Number(item.price) || 0,
          dietaryTags: (item.dietaryTags ?? []).filter((t: string) => ALLOWED_TAGS.includes(t)),
        }))
        .filter((item) => item.name),
    }))
    .filter((cat) => cat.items.length > 0);
}

export async function POST(request: Request) {
  try {
    await requireSession();

    const contentType = request.headers.get("content-type") ?? "";

    // ── Mode 1: Plain text paste (JSON body) ─────────────────────────────
    if (contentType.includes("application/json")) {
      const body = await request.json() as { text: string };
      const text = body.text?.trim();
      if (!text) {
        return NextResponse.json({ error: "No text provided" }, { status: 400 });
      }

      const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Here is the menu text:\n\n${text.slice(0, 12000)}` },
      ];

      const result = await callAI(messages);
      if (!result.ok) {
        return NextResponse.json({ error: "AI service error — please try again" }, { status: 502 });
      }

      try {
        const parsed = parseAIResponse(result.content!);
        return NextResponse.json({ categories: sanitizeCategories(parsed) });
      } catch {
        return NextResponse.json({ error: "AI returned invalid data. Try simplifying the text." }, { status: 422 });
      }
    }

    // ── Mode 2: File upload (multipart) ───────────────────────────────────
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const mime = file.type;
    const isImage = mime.startsWith("image/");
    const isPDF = mime === "application/pdf";

    if (!isImage && !isPDF) {
      return NextResponse.json(
        { error: "Only images (JPG, PNG, WebP) and PDF files are supported" },
        { status: 400 }
      );
    }

    let messages: object[];

    if (isImage) {
      // Step 1: extract text from the image via OCR.space
      const buffer = Buffer.from(await file.arrayBuffer());
      let ocrText: string;
      try {
        ocrText = await ocrSpaceExtract(buffer);
      } catch (err) {
        console.error("OCR extraction error:", err);
        return NextResponse.json(
          { error: "Could not read text from image. Try a clearer photo, upload a PDF, or paste the menu text instead." },
          { status: 422 }
        );
      }

      // Step 2: parse the extracted text into structured menu data
      messages = [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Here is the menu text extracted from an image:\n\n${ocrText.slice(0, 12000)}` },
      ];

      const result = await callAI(messages);
      if (!result.ok) {
        return NextResponse.json({ error: "AI service error — please try again" }, { status: 502 });
      }

      try {
        const parsed = parseAIResponse(result.content!);
        return NextResponse.json({ categories: sanitizeCategories(parsed) });
      } catch {
        return NextResponse.json({ error: "AI returned invalid data. Try a clearer image." }, { status: 422 });
      }
    }

    // PDF path
    const buffer = Buffer.from(await file.arrayBuffer());
    const pdfModule = await import("pdf-parse");
    const pdfParse = (pdfModule as unknown as { default: (buf: Buffer) => Promise<{ text: string }> }).default ?? pdfModule;
    const pdfData = await (pdfParse as (buf: Buffer) => Promise<{ text: string }>)(buffer);
    const text = pdfData.text?.trim();

    if (!text) {
      return NextResponse.json(
        { error: "Could not extract text from PDF. Try pasting the menu text instead." },
        { status: 422 }
      );
    }

    messages = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Here is the menu text:\n\n${text.slice(0, 12000)}` },
    ];

    const result = await callAI(messages);
    if (!result.ok) {
      return NextResponse.json({ error: "AI service error — please try again" }, { status: 502 });
    }

    try {
      const parsed = parseAIResponse(result.content!);
      return NextResponse.json({ categories: sanitizeCategories(parsed) });
    } catch {
      return NextResponse.json({ error: "AI returned invalid data. Try pasting the menu text instead." }, { status: 422 });
    }
  } catch (err: unknown) {
    if (err instanceof Response) return err;
    console.error("AI import error:", err);
    return NextResponse.json({ error: "Import failed" }, { status: 500 });
  }
}

// ── Bulk save ──────────────────────────────────────────────────────────────
export async function PUT(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user.restaurantId;

    const body = await request.json() as {
      categories: {
        name: string;
        items: {
          name: string;
          description: string;
          price: number;
          dietaryTags: string[];
          include: boolean;
        }[];
      }[];
    };

    const existingCats = await db.select({ id: menuCategories.id }).from(menuCategories).where(eq(menuCategories.restaurantId, restaurantId));
    const existingItems = await db.select({ id: menuItems.id }).from(menuItems).where(eq(menuItems.restaurantId, restaurantId));

    let catSortOrder = existingCats.length;
    let itemSortOrder = existingItems.length;
    let totalCategories = 0;
    let totalItems = 0;

    for (const cat of body.categories) {
      const includedItems = cat.items.filter((i) => i.include);
      if (!includedItems.length) continue;

      const [newCat] = await db
        .insert(menuCategories)
        .values({ restaurantId, name: cat.name.trim(), sortOrder: catSortOrder++ })
        .returning();

      totalCategories++;

      for (const item of includedItems) {
        await db.insert(menuItems).values({
          restaurantId,
          categoryId: newCat.id,
          name: item.name.trim(),
          description: item.description || null,
          price: item.price.toFixed(2),
          status: "draft",
          dietaryTags: item.dietaryTags,
          sortOrder: itemSortOrder++,
        });
        totalItems++;
      }
    }

    return NextResponse.json({ ok: true, totalCategories, totalItems });
  } catch (err: unknown) {
    if (err instanceof Response) return err;
    console.error("AI import save error:", err);
    return NextResponse.json({ error: "Save failed" }, { status: 500 });
  }
}
