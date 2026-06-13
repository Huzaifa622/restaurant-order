"use client";

import { useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useTheme } from "@/hooks/use-theme";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Icon } from "@/components/ui/icon";
import { Wordmark } from "@/components/ui/wordmark";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

type Screen = "welcome" | "menu" | "item" | "cart" | "status" | "table-picker";

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  cuisine: string | null;
  priceRange: string | null;
  logoUrl: string | null;
  opensAt: string | null;
  closesAt: string | null;
  isActive: boolean;
  address: string | null;
  brandColor: string | null;
}

interface TablePickerItem {
  id: string;
  number: number;
  displayName: string | null;
  area: string | null;
  isOccupied: boolean;
}

interface TableInfo {
  id: string;
  number: number;
  displayName: string | null;
  area: string | null;
  isOccupied: boolean;
  occupiedSince: string | null;
}

interface ItemVariant {
  id: string;
  name: string;
  priceModifier: string;
}

interface ItemExtra {
  id: string;
  name: string;
  price: string;
}

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: string;
  status: string;
  categoryId: string | null;
  imageUrl: string | null;
  dietaryTags: string[];
  isSoldOut: boolean;
  availableFrom: string | null;
  availableTo: string | null;
  variants: ItemVariant[];
  extras: ItemExtra[];
}

/** Returns true when the item is within its scheduled window (or has no schedule). */
function isItemAvailableNow(item: MenuItem): boolean {
  if (!item.availableFrom || !item.availableTo) return true;
  const now = new Date();
  const [fh, fm] = item.availableFrom.split(":").map(Number);
  const [th, tm] = item.availableTo.split(":").map(Number);
  const cur = now.getHours() * 60 + now.getMinutes();
  const from = fh * 60 + fm;
  const to   = th * 60 + tm;
  return to > from ? cur >= from && cur < to : cur >= from || cur < to; // handles overnight
}

function fmt12(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "am" : "pm";
  const h12 = h % 12 || 12;
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

const TAG_ICONS: Record<string, string> = {
  vegan: "🌱",
  vegetarian: "🥦",
  "gluten-free": "🌾",
  "dairy-free": "🥛",
  spicy: "🌶️",
  nuts: "🥜",
  halal: "✓",
  popular: "⭐",
};

interface Category {
  id: string;
  name: string;
  position: number;
}

interface ClosedInfo {
  name: string;
  logoUrl: string | null;
  opensAt: string | null;
  closesAt: string | null;
}

interface PublicMenu {
  closed?: boolean;
  restaurant: Restaurant & Partial<ClosedInfo>;
  categories: Category[];
  items: MenuItem[];
}

interface CartItem {
  menuItemId: string;
  menuItemName: string;
  variantId: string | null;
  variantName: string | null;
  extras: { extraId: string; extraName: string; price: number }[];
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface OrderStatusData {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  items: { menuItemName: string; variantName: string | null; quantity: number }[];
  createdAt: string;
}

const ITEM_TONES = ["#c9b896", "#e8d8b8", "#cfd8c8", "#e6b7a3", "#e9d9b3", "#d9c79a", "#c69e7a"];

function itemTone(item: MenuItem): string {
  return ITEM_TONES[item.name.charCodeAt(0) % ITEM_TONES.length];
}

// Defined at module level so its identity is stable across re-renders.
// If defined inside CustomerMenuPage, every state update creates a new Frame
// reference — React unmounts/remounts all children including inputs, losing focus.
function Frame({ children, style = {}, vars }: { children: React.ReactNode; style?: React.CSSProperties; vars?: React.CSSProperties }) {
  return (
    <div className="menu-frame-outer" style={{ minHeight: "100dvh", background: "var(--bg-3)", display: "flex", justifyContent: "center", ...vars }}>
      <div
        className="menu-frame"
        style={{
          width: "100%",
          minHeight: "100dvh",
          background: "var(--surface)",
          display: "flex",
          flexDirection: "column",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function CustomerMenuPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const tableId = searchParams.get("table");
  const { resolved: theme, toggle: toggleTheme } = useTheme();

  const [localTableId, setLocalTableId] = useState<string | null>(tableId);
  const [pickedTableId, setPickedTableId] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>(tableId ? "welcome" : "table-picker");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderNote, setOrderNote] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [serverCalled, setServerCalled] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Promo code
  const [promoInput, setPromoInput] = useState("");
  const [promoState, setPromoState] = useState<{
    promoId: string;
    code: string;
    discountType: "percent" | "flat";
    amount: string;
    discountAmount: number;
  } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);

  const [selectedVariant, setSelectedVariant] = useState<ItemVariant | null>(null);
  const [selectedExtras, setSelectedExtras] = useState<Record<string, boolean>>({});
  const [qty, setQty] = useState(1);

  const { data: menuData, isLoading } = useQuery<PublicMenu>({
    queryKey: ["public-menu", params.slug],
    queryFn: async () => {
      const { data } = await api.get<PublicMenu>(`/public/menu/${params.slug}`);
      return data;
    },
  });

  const { data: tableInfo } = useQuery<TableInfo | null>({
    queryKey: ["table-info", localTableId],
    queryFn: async () => {
      if (!localTableId) return null;
      const { data } = await api.get<{ table: TableInfo }>(`/public/table/${localTableId}`);
      return data.table;
    },
    enabled: !!localTableId,
  });

  const { data: availableTables, isLoading: tablesLoading } = useQuery<TablePickerItem[]>({
    queryKey: ["public-tables", menuData?.restaurant.id],
    queryFn: async () => {
      const { data } = await api.get<{ tables: TablePickerItem[] }>(`/public/tables?restaurantId=${menuData!.restaurant.id}`);
      return data.tables;
    },
    enabled: !!menuData?.restaurant.id && screen === "table-picker",
  });

  const { data: orderStatus } = useQuery<OrderStatusData | null>({
    queryKey: ["order-status", orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const { data } = await api.get<{ order: OrderStatusData }>(`/public/orders/${orderId}`);
      return data.order;
    },
    enabled: !!orderId,
    refetchInterval: orderId ? 10000 : false,
  });

  const placeOrder = useMutation({
    mutationFn: async () => {
      const restaurant = menuData?.restaurant;
      if (!restaurant) throw new Error("No restaurant");
      const { data } = await api.post<{ order: { id: string; orderNumber: string } }>("/public/orders", {
        restaurantId: restaurant.id,
        tableId: localTableId,
        note: orderNote || null,
        customerEmail: customerEmail.trim() || null,
        promoCode: promoState?.code || null,
        discountAmount: promoState?.discountAmount ?? null,
        items: cart.map((c) => ({
          menuItemId: c.menuItemId,
          menuItemName: c.menuItemName,
          variantId: c.variantId,
          variantName: c.variantName,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
          totalPrice: c.totalPrice,
          extras: c.extras,
        })),
      });
      return data.order;
    },
    onSuccess: (order) => {
      router.push(`/order/${order.id}`);
    },
  });

  const categories = menuData?.categories || [];
  const items = menuData?.items || [];

  const liveItems = items.filter((i) => i.status === "live");
  const filteredItems = activeCategory
    ? liveItems.filter((i) => i.categoryId === activeCategory)
    : liveItems;

  const cartTotal = cart.reduce((s, i) => s + i.totalPrice, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  function openItem(item: MenuItem) {
    if (item.isSoldOut || !isItemAvailableNow(item)) return;
    setSelectedItem(item);
    setSelectedVariant(item.variants.length > 0 ? item.variants[0] : null);
    setSelectedExtras({});
    setQty(1);
    setScreen("item");
  }

  function addToCart() {
    if (!selectedItem) return;
    const basePrice = parseFloat(selectedItem.price);
    const variantMod = selectedVariant ? parseFloat(selectedVariant.priceModifier) : 0;
    const extrasTotal = Object.entries(selectedExtras)
      .filter(([, v]) => v)
      .reduce((s, [k]) => {
        const extra = selectedItem.extras.find((e) => e.id === k);
        return s + (extra ? parseFloat(extra.price) : 0);
      }, 0);

    const unitPrice = basePrice + variantMod + extrasTotal;
    const extras = Object.entries(selectedExtras)
      .filter(([, v]) => v)
      .map(([k]) => {
        const ex = selectedItem.extras.find((e) => e.id === k)!;
        return { extraId: ex.id, extraName: ex.name, price: parseFloat(ex.price) };
      });

    const cartItem: CartItem = {
      menuItemId: selectedItem.id,
      menuItemName: selectedItem.name,
      variantId: selectedVariant?.id || null,
      variantName: selectedVariant?.name || null,
      extras,
      quantity: qty,
      unitPrice,
      totalPrice: unitPrice * qty,
    };

    setCart((prev) => {
      const existing = prev.findIndex(
        (c) =>
          c.menuItemId === cartItem.menuItemId &&
          c.variantId === cartItem.variantId &&
          JSON.stringify(c.extras) === JSON.stringify(cartItem.extras)
      );
      if (existing >= 0) {
        const next = [...prev];
        next[existing] = {
          ...next[existing],
          quantity: next[existing].quantity + qty,
          totalPrice: next[existing].totalPrice + cartItem.totalPrice,
        };
        return next;
      }
      return [...prev, cartItem];
    });
    setScreen("menu");
  }

  async function applyPromo() {
    if (!promoInput.trim() || !menuData?.restaurant) return;
    setPromoLoading(true);
    setPromoError("");
    const sub = cart.reduce((s, i) => s + i.totalPrice, 0);
    try {
      const res = await fetch("/api/public/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoInput.trim(),
          restaurantId: menuData.restaurant.id,
          subtotal: sub,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoError(data.error || "Invalid promo code");
        setPromoState(null);
      } else {
        setPromoState(data);
        setPromoInput("");
      }
    } catch {
      setPromoError("Could not validate code");
    } finally {
      setPromoLoading(false);
    }
  }


  if (isLoading) {
    return (
      <Frame>
        {/* Header */}
        <div style={{ padding: "16px 24px 12px", borderBottom: "1px solid var(--hairline)", flexShrink: 0 }}>
          <Skeleton width={80} height={20} radius="var(--r-sm)" />
        </div>

        {/* Category pill bar skeleton */}
        <div
          className="no-scrollbar"
          style={{
            display: "flex",
            gap: 6,
            overflowX: "auto",
            padding: "12px 24px",
            borderBottom: "1px solid var(--hairline)",
            flexShrink: 0,
          }}
        >
          {[40, 60, 75, 55, 65, 50].map((w, i) => (
            <Skeleton key={i} width={w} height={34} radius={999} style={{ flexShrink: 0 }} />
          ))}
        </div>

        {/* Item list skeleton */}
        <div style={{ flex: 1, padding: "16px 24px", display: "flex", flexDirection: "column", gap: 20 }}>
          <Skeleton width="40%" height={26} radius="var(--r-sm)" />
          <Skeleton width="25%" height={11} radius="var(--r-sm)" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8, paddingTop: 2 }}>
                <Skeleton width="70%" height={16} radius="var(--r-sm)" />
                <Skeleton width="90%" height={13} radius="var(--r-sm)" />
                <Skeleton width="55%" height={13} radius="var(--r-sm)" />
                <Skeleton width="30%" height={13} radius="var(--r-sm)" style={{ marginTop: 2 }} />
              </div>
              <Skeleton
                width={84}
                height={84}
                radius="var(--r-md)"
                style={{ flexShrink: 0 }}
              />
            </div>
          ))}
        </div>
      </Frame>
    );
  }

  if (!menuData) {
    return (
      <Frame>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 32 }}>🍽️</span>
          <p style={{ color: "var(--fg-3)", fontSize: 14 }}>Menu not found</p>
        </div>
      </Frame>
    );
  }

  if (menuData.closed) {
    const closed = menuData.restaurant;
    return (
      <Frame>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "28px 28px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Wordmark size={24} />
            <Badge dot variant="warn">Closed</Badge>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", gap: 0, paddingBottom: 48 }}>
            {closed.logoUrl ? (
              <img
                src={closed.logoUrl}
                alt={closed.name}
                style={{ width: 64, height: 64, borderRadius: "var(--r-lg)", objectFit: "cover", marginBottom: 20, border: "1px solid var(--hairline)" }}
              />
            ) : (
              <div style={{ width: 64, height: 64, borderRadius: "var(--r-lg)", background: "var(--bg-3)", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="utensils" size={28} style={{ color: "var(--fg-4)" }} />
              </div>
            )}
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 36, lineHeight: 1.05, margin: "0 0 12px", letterSpacing: "-0.02em" }}>
              We&apos;re closed<br />
              <em style={{ color: "var(--accent)", fontStyle: "italic" }}>right now.</em>
            </h1>
            <p style={{ fontSize: 14, color: "var(--fg-2)", lineHeight: 1.55, maxWidth: 280, margin: 0 }}>
              {closed.name} isn&apos;t taking orders at the moment. Please check back during opening hours.
            </p>
            {(closed.opensAt || closed.closesAt) && (
              <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-3)" }}>
                <Icon name="clock" size={13} />
                {closed.opensAt && closed.closesAt
                  ? `Open ${closed.opensAt} – ${closed.closesAt}`
                  : closed.opensAt
                  ? `Opens at ${closed.opensAt}`
                  : `Closes at ${closed.closesAt}`}
              </div>
            )}
          </div>
        </div>
      </Frame>
    );
  }

  const restaurant = menuData.restaurant;
  const brandVars = restaurant.brandColor
    ? ({ "--accent": restaurant.brandColor, "--accent-soft": `${restaurant.brandColor}1a` } as React.CSSProperties)
    : undefined;
  const tableName = tableInfo
    ? tableInfo.displayName || `Table ${tableInfo.number}`
    : localTableId
    ? "Your table"
    : null;

  /* ── Table picker ─────────────────────────────────────────────────────── */
  if (screen === "table-picker") {
    const areas = availableTables
      ? ([...new Set(availableTables.map((t) => t.area).filter(Boolean))] as string[])
      : [];
    const grouped = areas.length > 0
      ? areas.map((area) => ({ area, tables: availableTables!.filter((t) => t.area === area) }))
      : availableTables ? [{ area: null, tables: availableTables }] : [];

    return (
      <Frame vars={brandVars}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "28px 24px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Wordmark size={24} />
            <button onClick={toggleTheme} aria-label="Toggle theme" style={{ width: 32, height: 32, borderRadius: "var(--r-md)", border: "1px solid var(--hairline-2)", background: "var(--bg-2)", color: "var(--fg-3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Icon name={theme === "dark" ? "sun" : "moon"} size={14} />
            </button>
          </div>

          <div style={{ marginTop: 40 }}>
            {restaurant.logoUrl && (
              <img src={restaurant.logoUrl} alt={restaurant.name} style={{ width: 52, height: 52, borderRadius: "var(--r-lg)", objectFit: "cover", border: "1px solid var(--hairline)", marginBottom: 16 }} />
            )}
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 42, lineHeight: 1, margin: "0 0 10px", letterSpacing: "-0.03em" }}>
              Which table<br />
              <em style={{ color: "var(--accent)", fontStyle: "italic" }}>are you at?</em>
            </h1>
            <p style={{ fontSize: 14, color: "var(--fg-3)", margin: 0 }}>
              Select your table to get started.
            </p>
          </div>

          <div className="scroll" style={{ flex: 1, marginTop: 24, paddingBottom: 140 }}>
            {tablesLoading || isLoading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[1, 2, 3].map((i) => (
                  <div key={i}>
                    <Skeleton width={60} height={11} radius="var(--r-sm)" style={{ marginBottom: 8 }} />
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {[70, 80, 75, 90].map((w, j) => <Skeleton key={j} width={w} height={40} radius="var(--r-md)" />)}
                    </div>
                  </div>
                ))}
              </div>
            ) : !availableTables || availableTables.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 0", color: "var(--fg-3)" }}>
                <Icon name="utensils" size={28} style={{ marginBottom: 10 }} />
                <p style={{ fontSize: 14 }}>No tables set up yet — tap Skip to continue.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {grouped.map(({ area, tables }) => (
                  <div key={area || "all"}>
                    {area && (
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-4)", letterSpacing: "0.12em", marginBottom: 8 }}>
                        {area.toUpperCase()}
                      </div>
                    )}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {tables.map((t) => {
                        const label = t.displayName || `Table ${t.number}`;
                        const selected = pickedTableId === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => !t.isOccupied && setPickedTableId(t.id)}
                            disabled={t.isOccupied}
                            style={{
                              padding: "9px 16px",
                              borderRadius: "var(--r-md)",
                              border: `1.5px solid ${selected ? "var(--accent)" : "var(--hairline-2)"}`,
                              background: selected ? "var(--accent-soft, oklch(0.55 0.10 60 / 0.08))" : "var(--surface)",
                              color: selected ? "var(--accent)" : t.isOccupied ? "var(--fg-4)" : "var(--fg)",
                              fontSize: 14,
                              fontWeight: selected ? 500 : 400,
                              cursor: t.isOccupied ? "not-allowed" : "pointer",
                              opacity: t.isOccupied ? 0.5 : 1,
                            }}
                          >
                            {label}
                            {t.isOccupied && <span style={{ marginLeft: 5, fontSize: 11, color: "var(--fg-4)" }}>occupied</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ position: "sticky", bottom: 0, padding: "12px 16px 24px", background: "linear-gradient(transparent, var(--surface) 30%)" }}>
          <button
            onClick={() => { setLocalTableId(pickedTableId); setScreen("welcome"); }}
            disabled={!pickedTableId}
            style={{ width: "100%", padding: "15px 20px", background: pickedTableId ? "var(--accent)" : "var(--fg-4)", color: "#fff", border: "none", borderRadius: "var(--r-lg)", fontSize: 15, fontWeight: 500, cursor: pickedTableId ? "pointer" : "not-allowed", marginBottom: 8 }}
          >
            Continue
          </button>
          <button
            onClick={() => setScreen("welcome")}
            style={{ width: "100%", padding: "10px", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, color: "var(--fg-3)" }}
          >
            Skip — I&apos;ll select my table later
          </button>
        </div>
      </Frame>
    );
  }

  /* ── Welcome ──────────────────────────────────────────────────────────── */
  if (screen === "welcome") {
    return (
      <Frame vars={brandVars}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "28px 28px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Wordmark size={24} />
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={toggleTheme} aria-label="Toggle theme" style={{ width: 32, height: 32, borderRadius: "var(--r-md)", border: "1px solid var(--hairline-2)", background: "var(--bg-2)", color: "var(--fg-3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <Icon name={theme === "dark" ? "sun" : "moon"} size={14} />
              </button>
              <Badge dot variant={restaurant.isActive ? "ok" : "warn"}>
                {restaurant.isActive ? "Open" : "Closed"}
              </Badge>
            </div>
          </div>

          <div style={{ marginTop: 56 }}>
            {tableName && (
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.15em", marginBottom: 14 }}>
                {tableName.toUpperCase()}{tableInfo?.area ? ` · ${tableInfo.area.toUpperCase()}` : ""}
              </div>
            )}
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 50, lineHeight: 0.98, margin: "0 0 18px", letterSpacing: "-0.03em" }}>
              Good evening,<br />
              <em style={{ color: "var(--accent)", fontStyle: "italic" }}>buon&nbsp;appetito.</em>
            </h1>
            <p style={{ fontSize: 15, color: "var(--fg-2)", lineHeight: 1.5, maxWidth: 320, margin: 0 }}>
              Browse the menu, order from your phone, and we&apos;ll bring it to your table — no waiting, no app.
            </p>
          </div>

          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12, paddingBottom: 32 }}>
            <div style={{ display: "flex", gap: 16, color: "var(--fg-3)", fontSize: 12 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Icon name="clock" size={13} /> ~14 min</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Icon name="leaf" size={13} /> Veg options</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Icon name="flame" size={13} /> {restaurant.cuisine || "Fine dining"}</span>
            </div>
            <button
              onClick={() => setScreen("menu")}
              style={{ width: "100%", padding: "15px 20px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: "var(--r-lg)", fontSize: 15, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            >
              View menu <Icon name="arrow-right" size={16} />
            </button>
            <div style={{ textAlign: "center", fontSize: 11, color: "var(--fg-3)", fontFamily: "var(--font-mono)" }}>
              {restaurant.name.toUpperCase()}{restaurant.address ? ` · ${restaurant.address}` : ""}
            </div>
          </div>
        </div>
      </Frame>
    );
  }

  /* ── Menu browse ──────────────────────────────────────────────────────── */
  if (screen === "menu") {
    return (
      <Frame style={{ position: "relative" }} vars={brandVars}>
        <div style={{ padding: "16px 24px 12px", borderBottom: "1px solid var(--hairline)", flexShrink: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              {tableName && <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", letterSpacing: "0.12em" }}>{tableName.toUpperCase()}</div>}
              <Wordmark size={20} />
            </div>
            <button onClick={toggleTheme} aria-label="Toggle theme" style={{ width: 32, height: 32, borderRadius: "var(--r-md)", border: "1px solid var(--hairline-2)", background: "var(--bg-2)", color: "var(--fg-3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Icon name={theme === "dark" ? "sun" : "moon"} size={14} />
            </button>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto", padding: "12px 24px", borderBottom: "1px solid var(--hairline)", flexShrink: 0 }}>
            <button
              onClick={() => setActiveCategory(null)}
              style={{ padding: "7px 14px", borderRadius: 999, fontSize: 13, background: activeCategory === null ? "var(--fg)" : "transparent", color: activeCategory === null ? "var(--bg)" : "var(--fg-2)", border: `1px solid ${activeCategory === null ? "var(--fg)" : "var(--hairline)"}`, whiteSpace: "nowrap", flexShrink: 0, cursor: "pointer" }}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{ padding: "7px 14px", borderRadius: 999, fontSize: 13, background: activeCategory === cat.id ? "var(--fg)" : "transparent", color: activeCategory === cat.id ? "var(--bg)" : "var(--fg-2)", border: `1px solid ${activeCategory === cat.id ? "var(--fg)" : "var(--hairline)"}`, whiteSpace: "nowrap", flexShrink: 0, cursor: "pointer" }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        <div className="scroll" style={{ flex: 1, padding: "16px 24px 120px" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, marginBottom: 4 }}>
            {activeCategory ? categories.find((c) => c.id === activeCategory)?.name : "All items"}
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-3)", fontFamily: "var(--font-mono)", marginBottom: 16 }}>
            {filteredItems.length} {filteredItems.length === 1 ? "ITEM" : "ITEMS"}
          </div>

          {filteredItems.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "48px 0", color: "var(--fg-4)" }}>
              <Icon name="utensils" size={32} />
              <div style={{ fontSize: 14, color: "var(--fg-3)" }}>
                {activeCategory ? "No items in this category" : "No items available"}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {filteredItems.map((item) => (
                <div key={item.id} onClick={() => openItem(item)} style={{ display: "flex", gap: 14, cursor: (item.isSoldOut || !isItemAvailableNow(item)) ? "default" : "pointer", alignItems: "flex-start", opacity: (item.isSoldOut || !isItemAvailableNow(item)) ? 0.5 : 1 }}>
                  <div style={{ flex: 1, paddingTop: 2 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{item.name}</h3>
                    {item.description && <p style={{ margin: "4px 0 6px", fontSize: 13, color: "var(--fg-3)", lineHeight: 1.45 }}>{item.description}</p>}
                    {item.availableFrom && item.availableTo && (
                      <p style={{ margin: "0 0 4px", fontSize: 11, color: isItemAvailableNow(item) ? "var(--ok)" : "var(--fg-4)", fontFamily: "var(--font-mono)", display: "flex", alignItems: "center", gap: 4 }}>
                        🕐 {fmt12(item.availableFrom)}–{fmt12(item.availableTo)}
                        {!isItemAvailableNow(item) && " · not available now"}
                      </p>
                    )}
                    {item.dietaryTags?.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
                        {item.dietaryTags.map((tag) => (
                          <span
                            key={tag}
                            style={{
                              fontSize: 10,
                              padding: "2px 7px",
                              borderRadius: 999,
                              background: "var(--bg-2)",
                              color: "var(--fg-3)",
                              border: "1px solid var(--hairline)",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 3,
                            }}
                          >
                            <span>{TAG_ICONS[tag] ?? "•"}</span>
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>${parseFloat(item.price).toFixed(2)}</div>
                      {item.isSoldOut && (
                        <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 999, background: "var(--bg-3)", color: "var(--fg-3)", border: "1px solid var(--hairline)", fontFamily: "var(--font-mono)" }}>
                          SOLD OUT
                        </span>
                      )}
                      {!item.isSoldOut && item.availableFrom && item.availableTo && !isItemAvailableNow(item) && (
                        <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 999, background: "var(--bg-3)", color: "var(--fg-4)", border: "1px solid var(--hairline)", fontFamily: "var(--font-mono)" }}>
                          UNAVAILABLE
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ flexShrink: 0, width: 84, height: 84, borderRadius: "var(--r-md)", background: item.imageUrl ? "var(--bg-3)" : itemTone(item), overflow: "hidden" }}>
                    {item.imageUrl && <img src={item.imageUrl} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartCount > 0 && (
          <div style={{ position: "sticky", bottom: 0, padding: "0 16px 24px", background: "linear-gradient(transparent, var(--surface) 30%)" }}>
            <button
              onClick={() => setScreen("cart")}
              style={{ width: "100%", background: "var(--fg)", color: "var(--bg)", border: "none", borderRadius: "var(--r-lg)", padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", fontSize: 14, fontWeight: 500 }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ background: "var(--accent)", color: "#fff", borderRadius: 6, fontSize: 12, padding: "2px 7px", fontWeight: 600 }}>{cartCount}</span>
                Review order
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>${cartTotal.toFixed(2)}</span>
            </button>
          </div>
        )}
      </Frame>
    );
  }

  /* ── Item detail ─────────────────────────────────────────────────────── */
  if (screen === "item" && selectedItem) {
    // vars passed below on Frame
    const basePrice = parseFloat(selectedItem.price);
    const variantMod = selectedVariant ? parseFloat(selectedVariant.priceModifier) : 0;
    const extrasTotal = Object.entries(selectedExtras)
      .filter(([, v]) => v)
      .reduce((s, [k]) => s + (selectedItem.extras.find((e) => e.id === k) ? parseFloat(selectedItem.extras.find((e) => e.id === k)!.price) : 0), 0);
    const unitPrice = basePrice + variantMod + extrasTotal;
    const totalPrice = (unitPrice * qty).toFixed(2);

    return (
      <Frame style={{ position: "relative" }} vars={brandVars}>
        <div style={{ height: 260, flexShrink: 0, background: selectedItem.imageUrl ? "var(--bg-3)" : itemTone(selectedItem), overflow: "hidden", position: "relative" }}>
          {selectedItem.imageUrl && <img src={selectedItem.imageUrl} alt={selectedItem.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
          <button onClick={() => setScreen("menu")} style={{ position: "absolute", top: 16, left: 16, padding: 8, borderRadius: 999, background: "var(--surface)", border: "none", cursor: "pointer", display: "flex" }}>
            <Icon name="arrow-left" size={18} />
          </button>
          <button onClick={toggleTheme} aria-label="Toggle theme" style={{ position: "absolute", top: 16, right: 16, width: 36, height: 36, borderRadius: 999, background: "var(--surface)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--fg-3)" }}>
            <Icon name={theme === "dark" ? "sun" : "moon"} size={14} />
          </button>
        </div>

        <div className="scroll" style={{ flex: 1, padding: "20px 24px 160px" }}>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 30, lineHeight: 1, margin: "0 0 6px" }}>{selectedItem.name}</h1>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-3)" }}>${parseFloat(selectedItem.price).toFixed(2)}</div>
          {selectedItem.description && <p style={{ fontSize: 14, color: "var(--fg-2)", lineHeight: 1.55, marginTop: 12 }}>{selectedItem.description}</p>}
          {selectedItem.dietaryTags?.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
              {selectedItem.dietaryTags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: 12,
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: "var(--bg-2)",
                    color: "var(--fg-2)",
                    border: "1px solid var(--hairline)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontWeight: 500,
                  }}
                >
                  <span style={{ fontSize: 14 }}>{TAG_ICONS[tag] ?? "•"}</span>
                  {tag}
                </span>
              ))}
            </div>
          )}

          {selectedItem.variants.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>Size</span>
                <span style={{ fontSize: 12, color: "var(--fg-3)" }}>Required</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {selectedItem.variants.map((v) => (
                  <button key={v.id} onClick={() => setSelectedVariant(v)}
                    style={{ padding: 12, border: `1px solid ${selectedVariant?.id === v.id ? "var(--fg)" : "var(--hairline-2)"}`, borderRadius: "var(--r-md)", background: selectedVariant?.id === v.id ? "var(--bg-2)" : "var(--surface)", cursor: "pointer", textAlign: "left", display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontSize: 15, fontWeight: 500 }}>{v.name}</span>
                    <span style={{ fontSize: 11, color: "var(--fg-3)" }}>{parseFloat(v.priceModifier) > 0 ? `+$${parseFloat(v.priceModifier).toFixed(2)}` : "included"}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {selectedItem.extras.length > 0 && (
            <section style={{ marginTop: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 500 }}>Extras</span>
                <span style={{ fontSize: 12, color: "var(--fg-3)" }}>Optional</span>
              </div>
              <div style={{ border: "1px solid var(--hairline)", borderRadius: "var(--r-md)", overflow: "hidden" }}>
                {selectedItem.extras.map((ex, i) => (
                  <label key={ex.id}
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", cursor: "pointer", borderTop: i > 0 ? "1px solid var(--hairline)" : "none", background: selectedExtras[ex.id] ? "var(--bg-2)" : "transparent" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ width: 18, height: 18, borderRadius: 4, border: `1.5px solid ${selectedExtras[ex.id] ? "var(--fg)" : "var(--hairline-2)"}`, background: selectedExtras[ex.id] ? "var(--fg)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--bg)", flexShrink: 0 }}>
                        {selectedExtras[ex.id] && <Icon name="check" size={12} stroke={3} />}
                      </span>
                      <span style={{ fontSize: 14 }}>{ex.name}</span>
                    </span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--fg-2)" }}>+${parseFloat(ex.price).toFixed(2)}</span>
                    <input type="checkbox" checked={!!selectedExtras[ex.id]} onChange={() => setSelectedExtras({ ...selectedExtras, [ex.id]: !selectedExtras[ex.id] })} style={{ display: "none" }} />
                  </label>
                ))}
              </div>
            </section>
          )}
        </div>

        <div style={{ position: "sticky", bottom: 0, padding: "12px 16px 24px", background: "var(--surface)", borderTop: "1px solid var(--hairline)", display: "flex", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", background: "var(--surface)", border: "1px solid var(--hairline-2)", borderRadius: "var(--r-lg)" }}>
            <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ background: "transparent", border: "none", padding: "12px 12px", cursor: "pointer" }}><Icon name="minus" size={16} /></button>
            <span style={{ fontFamily: "var(--font-mono)", minWidth: 20, textAlign: "center", fontSize: 14 }}>{qty}</span>
            <button onClick={() => setQty(qty + 1)} style={{ background: "transparent", border: "none", padding: "12px 12px", cursor: "pointer" }}><Icon name="plus" size={16} /></button>
          </div>
          <button onClick={addToCart}
            style={{ flex: 1, padding: "14px 18px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: "var(--r-lg)", fontSize: 14, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            Add to order
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>${totalPrice}</span>
          </button>
        </div>
      </Frame>
    );
  }

  /* ── Cart ────────────────────────────────────────────────────────────── */
  if (screen === "cart") {
    const sub = cart.reduce((s, i) => s + i.totalPrice, 0);
    const discount = promoState ? Math.min(promoState.discountAmount, sub) : 0;
    const discountedSub = sub - discount;
    const tax = discountedSub * 0.0875;
    const total = discountedSub + tax;

    return (
      <Frame vars={brandVars}>
        <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--hairline)", flexShrink: 0 }}>
          <button onClick={() => setScreen("menu")} style={{ padding: 6, background: "transparent", border: "none", cursor: "pointer" }}><Icon name="arrow-left" size={18} /></button>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, lineHeight: 1 }}>Your order</div>
            {tableName && <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", marginTop: 2 }}>{tableName.toUpperCase()} · {cartCount} ITEM{cartCount !== 1 ? "S" : ""}</div>}
          </div>
          <button onClick={toggleTheme} aria-label="Toggle theme" style={{ width: 32, height: 32, borderRadius: "var(--r-md)", border: "1px solid var(--hairline-2)", background: "var(--bg-2)", color: "var(--fg-3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <Icon name={theme === "dark" ? "sun" : "moon"} size={14} />
          </button>
        </div>

        <div className="scroll" style={{ flex: 1, padding: "8px 20px 200px" }}>
          {cart.map((item, idx) => (
            <div key={idx} style={{ padding: "14px 0", borderBottom: idx < cart.length - 1 ? "1px solid var(--hairline)" : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{item.menuItemName}{item.variantName ? ` (${item.variantName})` : ""}</div>
                  {item.extras.length > 0 && <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 2 }}>+ {item.extras.map((e) => e.extraName).join(" · ")}</div>}
                </div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>${item.totalPrice.toFixed(2)}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--hairline)", borderRadius: 999 }}>
                  <button onClick={() => setCart((prev) => prev.map((c, i) => i === idx ? { ...c, quantity: c.quantity - 1, totalPrice: c.unitPrice * (c.quantity - 1) } : c).filter((c) => c.quantity > 0))} style={{ background: "transparent", border: "none", padding: "6px 10px", cursor: "pointer" }}><Icon name="minus" size={13} /></button>
                  <span style={{ fontFamily: "var(--font-mono)", minWidth: 16, textAlign: "center", fontSize: 13 }}>{item.quantity}</span>
                  <button onClick={() => setCart((prev) => prev.map((c, i) => i === idx ? { ...c, quantity: c.quantity + 1, totalPrice: c.unitPrice * (c.quantity + 1) } : c))} style={{ background: "transparent", border: "none", padding: "6px 10px", cursor: "pointer" }}><Icon name="plus" size={13} /></button>
                </div>
                <button onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))} style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: 12, color: "var(--fg-3)", display: "flex", alignItems: "center", gap: 4, padding: "4px 8px" }}>
                  <Icon name="trash" size={12} /> Remove
                </button>
              </div>
            </div>
          ))}

          <button onClick={() => setScreen("menu")} style={{ marginTop: 16, width: "100%", padding: "12px 16px", border: "1px solid var(--hairline)", borderRadius: "var(--r-md)", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--fg-2)" }}>
            <Icon name="plus" size={16} /> Add more items
          </button>

          <div style={{ marginTop: 24 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Notes for the kitchen</label>
            <textarea value={orderNote} onChange={(e) => setOrderNote(e.target.value)} placeholder="Allergies, timing, anything else…" rows={2}
              style={{ width: "100%", padding: "10px 14px", fontSize: 13, border: "1px solid var(--hairline-2)", borderRadius: "var(--r-md)", background: "var(--surface)", color: "var(--fg)", resize: "none", outline: "none" }} />
          </div>

          <div style={{ marginTop: 14 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
              Email receipt <span style={{ fontWeight: 400, color: "var(--fg-4)" }}>(optional)</span>
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="you@example.com"
              style={{ width: "100%", padding: "10px 14px", fontSize: 13, border: "1px solid var(--hairline-2)", borderRadius: "var(--r-md)", background: "var(--surface)", color: "var(--fg)", outline: "none", boxSizing: "border-box" }}
            />
          </div>

          {/* Promo code */}
          <div style={{ marginTop: 14 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
              Promo code <span style={{ fontWeight: 400, color: "var(--fg-4)" }}>(optional)</span>
            </label>
            {promoState ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "oklch(0.55 0.10 150 / 0.08)", border: "1px solid oklch(0.55 0.10 150 / 0.25)", borderRadius: "var(--r-md)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon name="tag" size={14} style={{ color: "var(--ok)" }} />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--ok)", fontWeight: 500 }}>{promoState.code}</span>
                  <span style={{ fontSize: 12, color: "var(--fg-3)" }}>
                    {promoState.discountType === "percent"
                      ? `${parseFloat(promoState.amount)}% off`
                      : `$${parseFloat(promoState.amount).toFixed(2)} off`}
                  </span>
                </div>
                <button onClick={() => { setPromoState(null); setPromoError(""); }} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--fg-3)", fontSize: 12, padding: 4 }}>
                  <Icon name="x" size={14} />
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && applyPromo()}
                  placeholder="ENTER CODE"
                  style={{ flex: 1, padding: "10px 14px", fontSize: 13, border: `1px solid ${promoError ? "var(--danger)" : "var(--hairline-2)"}`, borderRadius: "var(--r-md)", background: "var(--surface)", color: "var(--fg)", outline: "none", fontFamily: "var(--font-mono)", letterSpacing: "0.05em" }}
                />
                <button
                  onClick={applyPromo}
                  disabled={promoLoading || !promoInput.trim()}
                  style={{ padding: "10px 16px", background: "var(--fg)", color: "var(--bg)", border: "none", borderRadius: "var(--r-md)", fontSize: 13, fontWeight: 500, cursor: promoLoading ? "not-allowed" : "pointer", whiteSpace: "nowrap", opacity: !promoInput.trim() ? 0.5 : 1 }}
                >
                  {promoLoading ? "…" : "Apply"}
                </button>
              </div>
            )}
            {promoError && <div style={{ fontSize: 12, color: "var(--danger)", marginTop: 5 }}>{promoError}</div>}
          </div>

          <div style={{ marginTop: 20, padding: 16, background: "var(--bg-2)", borderRadius: "var(--r-md)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--fg-2)" }}><span>Subtotal</span><span style={{ fontFamily: "var(--font-mono)" }}>${sub.toFixed(2)}</span></div>
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--ok)", marginTop: 6 }}>
                <span>Discount ({promoState!.code})</span>
                <span style={{ fontFamily: "var(--font-mono)" }}>−${discount.toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--fg-2)", marginTop: 6 }}><span>Tax (8.75%)</span><span style={{ fontFamily: "var(--font-mono)" }}>${tax.toFixed(2)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 500, marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--hairline)" }}><span>Total</span><span style={{ fontFamily: "var(--font-mono)" }}>${total.toFixed(2)}</span></div>
          </div>
        </div>

        <div style={{ position: "sticky", bottom: 0, padding: "12px 16px 24px", background: "var(--surface)", borderTop: "1px solid var(--hairline)" }}>
          {/* Table occupied warning */}
          {tableInfo?.isOccupied && (
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "10px 12px", background: "oklch(0.55 0.18 25 / .08)", border: "1px solid oklch(0.55 0.18 25 / .25)", borderRadius: "var(--r-md)", marginBottom: 10 }}>
              <Icon name="x" size={15} style={{ color: "var(--danger)", flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 13, color: "var(--danger)", lineHeight: 1.4 }}>
                This table is currently occupied. Please ask a staff member for assistance.
              </span>
            </div>
          )}
          {/* Generic checkout error */}
          {checkoutError && !tableInfo?.isOccupied && (
            <div style={{ fontSize: 12, color: "var(--danger)", marginBottom: 8, textAlign: "center" }}>{checkoutError}</div>
          )}
          {/* Stripe payment button — shown when Stripe is configured */}
          {process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY && !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.includes("YOUR_KEY") ? (
            <button
              onClick={async () => {
                const restaurant = menuData?.restaurant;
                if (!restaurant) return;
                setCheckoutError("");
                try {
                  const res = await fetch("/api/stripe/checkout", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      restaurantId: restaurant.id,
                      tableId: localTableId,
                      note: orderNote || null,
                      customerEmail: customerEmail.trim() || null,
                      promoCode: promoState?.code || null,
                      discountAmount: discount > 0 ? discount : null,
                      items: cart.map((c) => ({
                        menuItemId: c.menuItemId,
                        menuItemName: c.menuItemName,
                        variantId: c.variantId,
                        variantName: c.variantName,
                        quantity: c.quantity,
                        unitPrice: c.unitPrice,
                        totalPrice: c.totalPrice,
                        extras: c.extras,
                      })),
                    }),
                  });
                  const data = await res.json();
                  if (res.status === 409) { setCheckoutError(data.error); return; }
                  if (data.url) window.location.href = data.url;
                } catch {
                  setCheckoutError("Something went wrong. Please try again.");
                }
              }}
              disabled={cart.length === 0 || !!tableInfo?.isOccupied}
              style={{ width: "100%", padding: "15px 20px", background: tableInfo?.isOccupied ? "var(--fg-4)" : "var(--accent)", color: "#fff", border: "none", borderRadius: "var(--r-lg)", fontSize: 15, fontWeight: 500, cursor: tableInfo?.isOccupied ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon name="check-circle" size={16} /> Pay now
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>${total.toFixed(2)}</span>
            </button>
          ) : (
            /* Free flow — no Stripe configured */
            <button
              onClick={() => { setCheckoutError(""); placeOrder.mutate(); }}
              disabled={placeOrder.isPending || cart.length === 0 || !!tableInfo?.isOccupied}
              style={{ width: "100%", padding: "15px 20px", background: (placeOrder.isPending || tableInfo?.isOccupied) ? "var(--fg-3)" : "var(--accent)", color: "#fff", border: "none", borderRadius: "var(--r-lg)", fontSize: 15, fontWeight: 500, cursor: (placeOrder.isPending || tableInfo?.isOccupied) ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              {placeOrder.isPending
                ? <span style={{ margin: "0 auto" }}>Sending…</span>
                : <><span>Send to kitchen</span><span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>${total.toFixed(2)}</span></>}
            </button>
          )}
        </div>
      </Frame>
    );
  }

  /* ── Order status ────────────────────────────────────────────────────── */
  if (screen === "status") {
    const statusSteps = [
      { key: "pending", label: "Order received" },
      { key: "preparing", label: "In the kitchen" },
      { key: "ready", label: "Ready" },
      { key: "delivered", label: "At your table" },
    ];
    const currentIdx = statusSteps.findIndex((s) => s.key === orderStatus?.status);

    return (
      <Frame vars={brandVars}>
        <div style={{ padding: "14px 20px", flexShrink: 0 }}>
          <Wordmark size={20} />
        </div>

        <div className="scroll" style={{ flex: 1, padding: "0 24px 48px" }}>
          <div style={{ marginTop: 12 }}>
            {orderStatus && <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>ORDER #{orderStatus.orderNumber}{tableName ? ` · ${tableName.toUpperCase()}` : ""}</div>}
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 40, lineHeight: 1, margin: "12px 0 8px" }}>
              We&apos;ve got it<span style={{ color: "var(--accent)" }}>.</span>
            </h1>
            <p style={{ margin: 0, color: "var(--fg-2)", fontSize: 14, lineHeight: 1.5 }}>Sit tight — your server will bring it to the table.</p>
          </div>

          <div style={{ marginTop: 28, position: "relative" }}>
            <div style={{ position: "absolute", left: 11, top: 12, bottom: 12, width: 1, background: "var(--hairline-2)" }} />
            {statusSteps.map((s, i) => {
              const done = currentIdx >= 0 && i <= currentIdx;
              const active = i === currentIdx;
              return (
                <div key={s.key} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "10px 0", position: "relative" }}>
                  <div style={{ width: 22, height: 22, borderRadius: 999, flexShrink: 0, border: `1.5px solid ${done ? "var(--fg)" : "var(--hairline-2)"}`, background: done && !active ? "var(--fg)" : "var(--surface)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--bg)", zIndex: 1, boxShadow: active ? "0 0 0 6px rgba(26,24,22,0.08)" : "none" }}>
                    {done && !active && <Icon name="check" size={11} stroke={3} />}
                    {active && <span style={{ width: 8, height: 8, background: "var(--accent)", borderRadius: 999 }} />}
                  </div>
                  <div style={{ flex: 1, paddingTop: 1 }}>
                    <span style={{ fontSize: 15, fontWeight: active ? 500 : 400, color: done ? "var(--fg)" : "var(--fg-3)" }}>{s.label}</span>
                    {active && <div style={{ fontSize: 12, color: "var(--accent)", marginTop: 2 }}>Currently in progress</div>}
                  </div>
                </div>
              );
            })}
          </div>

          {orderStatus && (
            <div style={{ marginTop: 28, padding: 18, background: "var(--bg-2)", border: "1px solid var(--hairline)", borderRadius: "var(--r-md)" }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>Order summary</div>
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                {orderStatus.items.map((item, i) => (
                  <div key={i} style={{ fontSize: 13, color: "var(--fg-2)" }}>
                    {item.quantity} × {item.menuItemName}{item.variantName ? ` (${item.variantName})` : ""}
                  </div>
                ))}
              </div>
              <hr style={{ border: "none", borderTop: "1px solid var(--hairline)", margin: "12px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span>Total</span>
                <span style={{ fontFamily: "var(--font-mono)" }}>${parseFloat(orderStatus.total).toFixed(2)}</span>
              </div>
            </div>
          )}

          <button onClick={() => { setScreen("menu"); setOrderId(null); }} style={{ marginTop: 16, width: "100%", padding: "12px 16px", border: "1px solid var(--hairline)", borderRadius: "var(--r-md)", background: "transparent", cursor: "pointer", fontSize: 14, color: "var(--fg-2)" }}>
            Order more
          </button>

          <button
            onClick={() => {
              setServerCalled(true);
              setTimeout(() => setServerCalled(false), 4000);
            }}
            style={{
              marginTop: 10,
              width: "100%",
              padding: "12px 16px",
              border: `1px solid ${serverCalled ? "var(--ok)" : "var(--hairline)"}`,
              borderRadius: "var(--r-md)",
              background: serverCalled ? "oklch(0.55 0.10 150 / 0.08)" : "transparent",
              cursor: "pointer",
              fontSize: 14,
              color: serverCalled ? "var(--ok)" : "var(--fg-2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              transition: "all 0.2s",
            }}
          >
            <Icon name={serverCalled ? "check" : "bell"} size={15} />
            {serverCalled ? "Server is on the way" : "Call server"}
          </button>
        </div>
      </Frame>
    );
  }

  return null;
}
