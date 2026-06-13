import { redirect } from "next/navigation";
import { db } from "@/db";
import { restaurantTables, restaurants } from "@/db/schema";
import { eq } from "drizzle-orm";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function QREntryPage({ params }: Props) {
  const { token } = await params;

  // Try per-table token first
  const [tableResult] = await db
    .select({
      tableId: restaurantTables.id,
      restaurantSlug: restaurants.slug,
      isActive: restaurantTables.isActive,
    })
    .from(restaurantTables)
    .innerJoin(restaurants, eq(restaurantTables.restaurantId, restaurants.id))
    .where(eq(restaurantTables.qrToken, token))
    .limit(1);

  if (tableResult) {
    if (!tableResult.isActive) redirect("/");
    redirect(`/menu/${tableResult.restaurantSlug}?table=${tableResult.tableId}`);
  }

  // Fall back to restaurant-level QR token
  const [restaurantResult] = await db
    .select({ slug: restaurants.slug, isActive: restaurants.isActive })
    .from(restaurants)
    .where(eq(restaurants.qrToken, token))
    .limit(1);

  if (!restaurantResult || !restaurantResult.isActive) redirect("/");

  redirect(`/menu/${restaurantResult.slug}`);
}
