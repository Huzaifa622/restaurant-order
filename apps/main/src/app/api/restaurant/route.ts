import { NextResponse } from "next/server";
import { requireSession, getSession } from "@/lib/session";
import { db } from "@/db";
import { restaurants, profiles, ownerRestaurants } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    if (!restaurantId) {
      return NextResponse.json({ restaurant: null });
    }

    const [restaurant] = await db
      .select()
      .from(restaurants)
      .where(eq(restaurants.id, restaurantId));

    return NextResponse.json({ restaurant: restaurant || null });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const userId = session.user!.id;
    const body = await request.json();
    const { name, slug, cuisine, priceRange, address, opensAt, closesAt, logoUrl } = body as {
      name: string;
      slug?: string;
      cuisine?: string;
      priceRange?: string;
      address?: string;
      opensAt?: string;
      closesAt?: string;
      logoUrl?: string;
    };

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Auto-generate slug from name if not provided, then make it unique
    const baseSlug = (slug?.trim() || name.trim())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Append random suffix to avoid collisions
    const { nanoid } = await import("nanoid");
    const uniqueSlug = `${baseSlug}-${nanoid(5)}`;

    const [restaurant] = await db
      .insert(restaurants)
      .values({
        name: name.trim(),
        slug: uniqueSlug,
        qrToken: nanoid(12),
        cuisine: cuisine || null,
        priceRange: priceRange || null,
        address: address || null,
        opensAt: opensAt || null,
        closesAt: closesAt || null,
        logoUrl: logoUrl || null,
      })
      .returning();

    // Link owner → restaurant in the join table
    await db
      .insert(ownerRestaurants)
      .values({ ownerId: userId, restaurantId: restaurant.id })
      .onConflictDoNothing();

    // Switch active restaurant on profile
    await db
      .update(profiles)
      .set({ restaurantId: restaurant.id })
      .where(eq(profiles.id, userId));

    // Update session with new restaurantId
    const ironSession = await getSession();
    if (ironSession.user) {
      ironSession.user.restaurantId = restaurant.id;
      await ironSession.save();
    }

    return NextResponse.json({ restaurant });
  } catch (err: unknown) {
    console.error("Create Restaurant Error:", err);
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Failed to create restaurant", details: (err as Error)?.message || String(err) }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const body = await request.json();

    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.cuisine !== undefined) updates.cuisine = body.cuisine;
    if (body.priceRange !== undefined) updates.priceRange = body.priceRange;
    if (body.address !== undefined) updates.address = body.address;
    if (body.opensAt !== undefined) updates.opensAt = body.opensAt;
    if (body.closesAt !== undefined) updates.closesAt = body.closesAt;
    if (body.description !== undefined) updates.description = body.description;
    if (body.logoUrl !== undefined) updates.logoUrl = body.logoUrl;
    if (body.isActive !== undefined) updates.isActive = body.isActive;
    if (body.brandColor !== undefined) updates.brandColor = body.brandColor;
    if (body.whatsappPhone !== undefined) updates.whatsappPhone = body.whatsappPhone;

    const [restaurant] = await db
      .update(restaurants)
      .set(updates)
      .where(eq(restaurants.id, restaurantId))
      .returning();

    return NextResponse.json({ restaurant });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
