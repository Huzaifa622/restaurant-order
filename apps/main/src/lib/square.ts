/**
 * Square POS API client
 *
 * Supports both sandbox (SQUARE_ENV=sandbox) and production environments.
 * All calls are authenticated with the restaurant's stored access token
 * (fetched from pos_connections table), falling back to env-var credentials
 * for sandbox convenience.
 */

const SQUARE_BASE_URL =
  process.env.SQUARE_ENV === "sandbox"
    ? "https://connect.squareupsandbox.com"
    : "https://connect.squareup.com";

const SQUARE_VERSION = "2024-10-17";

// ── Low-level fetch wrapper ───────────────────────────────────────────────────

export async function squareFetch(
  path: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<Response> {
  return fetch(`${SQUARE_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Square-Version": SQUARE_VERSION,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SquareLocation {
  id: string;
  name: string;
  address?: { address_line_1?: string };
  merchant_id?: string;
  status?: string;
}

export interface SquareMoney {
  amount: number; // cents
  currency: string;
}

export interface SquareCatalogItemVariation {
  id: string;
  type: "ITEM_VARIATION";
  item_variation_data: {
    name: string;
    price_money?: SquareMoney;
    item_id: string;
  };
}

export interface SquareCatalogItem {
  id: string;
  type: "ITEM";
  item_data: {
    name: string;
    description?: string;
    category_id?: string;
    variations?: SquareCatalogItemVariation[];
  };
}

export interface SquareCatalogCategory {
  id: string;
  type: "CATEGORY";
  category_data: { name: string };
}

export type SquareCatalogObject =
  | SquareCatalogItem
  | SquareCatalogCategory
  | SquareCatalogItemVariation
  | { id: string; type: string };

// ── Location helpers ──────────────────────────────────────────────────────────

export async function getSquareLocation(
  accessToken: string,
  locationId: string
): Promise<SquareLocation | null> {
  const res = await squareFetch(`/v2/locations/${locationId}`, accessToken);
  if (!res.ok) return null;
  const json = (await res.json()) as { location?: SquareLocation };
  return json.location ?? null;
}

// ── Catalog helpers ───────────────────────────────────────────────────────────

export async function getSquareCatalog(
  accessToken: string
): Promise<SquareCatalogObject[]> {
  const objects: SquareCatalogObject[] = [];
  let cursor: string | undefined;

  do {
    const url = `/v2/catalog/list?types=ITEM,CATEGORY${cursor ? `&cursor=${cursor}` : ""}`;
    const res = await squareFetch(url, accessToken);
    if (!res.ok) break;
    const json = (await res.json()) as {
      objects?: SquareCatalogObject[];
      cursor?: string;
    };
    objects.push(...(json.objects ?? []));
    cursor = json.cursor;
  } while (cursor);

  return objects;
}

// ── Order helpers ─────────────────────────────────────────────────────────────

export interface SquareLineItem {
  name: string;
  quantity: string; // must be a string e.g. "2"
  base_price_money: SquareMoney;
  note?: string;
  modifiers?: { name: string; base_price_money: SquareMoney }[];
}

export interface CreateSquareOrderInput {
  idempotencyKey: string; // use Quinta order ID
  locationId: string;
  referenceId: string; // Quinta order number e.g. Q-ABCD
  lineItems: SquareLineItem[];
  note?: string | null;
  tableLabel?: string | null;
}

export async function createSquareOrder(
  accessToken: string,
  input: CreateSquareOrderInput
): Promise<{ orderId: string } | null> {
  const body = {
    idempotency_key: input.idempotencyKey,
    order: {
      location_id: input.locationId,
      reference_id: input.referenceId,
      line_items: input.lineItems,
      fulfillments: [
        {
          type: "PICKUP" as const,
          state: "PROPOSED" as const,
          pickup_details: {
            note: [input.tableLabel, input.note].filter(Boolean).join(" | ") || undefined,
            schedule_type: "ASAP" as const,
            pickup_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          },
        },
      ],
    },
  };

  const res = await squareFetch("/v2/orders", accessToken, {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("[square] createOrder failed:", res.status, err);
    return null;
  }

  const json = (await res.json()) as { order?: { id: string } };
  return json.order?.id ? { orderId: json.order.id } : null;
}

// ── Utility ───────────────────────────────────────────────────────────────────

/** Convert a dollar amount (e.g. "12.50") to Square cents integer */
export function toCents(dollars: string | number): number {
  return Math.round(parseFloat(String(dollars)) * 100);
}
