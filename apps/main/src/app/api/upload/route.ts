import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase";
import sharp from "sharp";

const BUCKET = "menu-images";

// Algorithmic enhancement fallback (no AI key required)
async function enhanceFoodImageSharp(buffer: Buffer): Promise<{ data: Buffer; contentType: string }> {
  const data = await sharp(buffer)
    .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
    .modulate({ saturation: 1.15, brightness: 1.02 })
    .sharpen({ sigma: 0.6, m1: 0.5, m2: 0.3 })
    .normalise()
    .webp({ quality: 88, effort: 4 })
    .toBuffer();
  return { data, contentType: "image/webp" };
}

// AI enhancement using Replicate Real-ESRGAN (requires REPLICATE_API_TOKEN)
async function enhanceFoodImageAI(buffer: Buffer): Promise<{ data: Buffer; contentType: string }> {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) throw new Error("REPLICATE_API_TOKEN not configured");

  const jpegBuffer = await sharp(buffer)
    .resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 90 })
    .toBuffer();

  const base64 = jpegBuffer.toString("base64");
  const dataUrl = `data:image/jpeg;base64,${base64}`;

  // Create prediction with nightmareai/real-esrgan
  const createRes = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      version: "42fed1c4974146d4d2414e2be2c5277c7fcf05fcc3a73abf41610695738c1d7b",
      input: { image: dataUrl, scale: 2, face_enhance: false },
    }),
  });
  if (!createRes.ok) throw new Error(`Replicate create error: ${createRes.status}`);
  let prediction = await createRes.json();

  // Poll until complete (max 60s)
  const deadline = Date.now() + 60_000;
  while (prediction.status !== "succeeded" && prediction.status !== "failed") {
    if (Date.now() > deadline) throw new Error("Replicate timeout");
    await new Promise((r) => setTimeout(r, 2000));
    const pollRes = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    prediction = await pollRes.json();
  }

  if (prediction.status === "failed") throw new Error(`Replicate failed: ${prediction.error}`);

  const imageRes = await fetch(prediction.output as string);
  const enhanced = Buffer.from(await imageRes.arrayBuffer());

  const webp = await sharp(enhanced).webp({ quality: 88 }).toBuffer();
  return { data: webp, contentType: "image/webp" };
}

export async function POST(request: Request) {
  try {
    await requireSession();

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const skipEnhance = formData.get("enhance") === "0";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 5 MB" }, { status: 400 });
    }

    const supabase = createSupabaseServerClient();

    // Ensure bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    if (!buckets?.find((b) => b.name === BUCKET)) {
      await supabase.storage.createBucket(BUCKET, { public: true });
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());

    // Enhance unless explicitly skipped
    let uploadBuffer: Buffer;
    let uploadContentType: string;
    let enhanced = false;

    if (!skipEnhance) {
      try {
        // Use AI enhancement if Replicate is configured, else fall back to Sharp
        const result = process.env.REPLICATE_API_TOKEN
          ? await enhanceFoodImageAI(rawBuffer)
          : await enhanceFoodImageSharp(rawBuffer);
        uploadBuffer = result.data;
        uploadContentType = result.contentType;
        enhanced = true;
      } catch (err) {
        console.warn("AI enhancement failed, falling back to Sharp:", err);
        try {
          const result = await enhanceFoodImageSharp(rawBuffer);
          uploadBuffer = result.data;
          uploadContentType = result.contentType;
          enhanced = true;
        } catch {
          uploadBuffer = rawBuffer;
          uploadContentType = file.type;
        }
      }
    } else {
      uploadBuffer = rawBuffer;
      uploadContentType = file.type;
    }

    const ext = enhanced ? "webp" : (file.name.split(".").pop() || "jpg");
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, uploadBuffer, { contentType: uploadContentType, upsert: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);

    return NextResponse.json({ url: urlData.publicUrl, enhanced });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
