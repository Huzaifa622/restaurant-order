"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Wordmark } from "@/components/ui/wordmark";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/providers/user-provider";
import { ROUTES } from "@/common/constants/routes";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { useTheme } from "@/hooks/use-theme";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";

const navItems = [
  { key: "orders", label: "Live orders", icon: "kitchen" as const, href: ROUTES.ADMIN.ORDERS },
  { key: "menu", label: "Menu", icon: "utensils" as const, href: ROUTES.ADMIN.MENU },
  { key: "tables", label: "Tables & QR", icon: "table" as const, href: ROUTES.ADMIN.TABLES },
  { key: "analytics", label: "Analytics", icon: "chart" as const, href: ROUTES.ADMIN.ANALYTICS },
  { key: "promo-codes", label: "Promo codes", icon: "tag" as const, href: ROUTES.ADMIN.PROMO_CODES },
  { key: "whatsapp", label: "WhatsApp", icon: "message-circle" as const, href: ROUTES.ADMIN.WHATSAPP },
  { key: "pos", label: "Square POS", icon: "tag" as const, href: ROUTES.ADMIN.POS },
  { key: "staff", label: "Staff", icon: "users" as const, href: ROUTES.ADMIN.STAFF },
  { key: "billing", label: "Billing", icon: "credit-card" as const, href: ROUTES.ADMIN.BILLING },
  { key: "settings", label: "Settings", icon: "settings" as const, href: ROUTES.ADMIN.SETTINGS },
];

export function AdminSidebar({ isOpen, onClose }: { isOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { user } = useUser();
  const router = useRouter();
  const { resolved, toggle } = useTheme();
  const [restaurantDropdownOpen, setRestaurantDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setRestaurantDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data: restaurant } = useQuery<{ name: string; cuisine: string | null; slug: string }>({
    queryKey: QUERY_KEYS.RESTAURANT.ME,
    queryFn: async () => {
      const { data } = await api.get<{ restaurant: { name: string; cuisine: string | null; slug: string } }>("/restaurant");
      return data.restaurant;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: allRestaurants } = useQuery<{ id: string; name: string; cuisine: string | null; slug: string }[]>({
    queryKey: ["restaurants", "all"],
    queryFn: async () => {
      const { data } = await api.get<{ restaurants: { id: string; name: string; cuisine: string | null; slug: string }[] }>("/restaurants");
      return data.restaurants;
    },
    staleTime: 5 * 60 * 1000,
  });

  const queryClient = useQueryClient();

  async function handleSwitchRestaurant(restaurantId: string) {
    await api.post("/restaurant/switch", { restaurantId });
    // Invalidate all queries and reload so the new restaurant's data is shown
    await queryClient.invalidateQueries();
    router.refresh();
    setRestaurantDropdownOpen(false);
  }

  const { data: statsData } = useQuery<{ todayRevenue: number; todayOrders: number }>({
    queryKey: ["orders", "stats", "sidebar"],
    queryFn: async () => {
      const { data } = await api.get<{ stats: { todayRevenue: number; todayOrders: number } }>("/orders/stats");
      return data.stats;
    },
    refetchInterval: 60000,
  });

  const activeKey = navItems.find((item) => pathname.startsWith(item.href))?.key;

  async function handleSignOut() {
    await api.post("/auth/sign-out");
    router.push(ROUTES.AUTH.LOGIN);
  }

  return (
    <aside
      className={"admin-sidebar" + (isOpen ? " open" : "")}
      style={{
        width: 220,
        flex: "0 0 220px",
        borderRight: "1px solid var(--hairline)",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
        padding: "20px 14px",
        height: "100dvh",
      }}
    >
      {/* Close button — mobile only */}
      <div className="show-mobile" style={{ justifyContent: "flex-end", marginBottom: 4 }}>
        <button
          onClick={onClose}
          style={{
            padding: 6,
            background: "none",
            border: "1px solid var(--hairline)",
            borderRadius: "var(--r-sm)",
            cursor: "pointer",
            color: "var(--fg-3)",
          }}
        >
          <Icon name="x" size={15} />
        </button>
      </div>

      {/* Logo + ADMIN badge */}
      <div
        style={{
          padding: "4px 8px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Wordmark size={20} />
        <Badge variant="default" className="text-[9px] px-1.5 py-0.5">ADMIN</Badge>
      </div>

      {/* Restaurant switcher */}
      <div ref={dropdownRef} style={{ position: "relative", marginBottom: 16 }}>
        <button
          onClick={() => setRestaurantDropdownOpen((o) => !o)}
          style={{
            width: "100%",
            padding: "8px",
            borderRadius: "var(--r-md)",
            background: "var(--bg-2)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            border: restaurantDropdownOpen ? "1px solid var(--hairline-2)" : "1px solid transparent",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "var(--r-sm)",
              background: "var(--fg)",
              color: "var(--bg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "var(--font-serif)",
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            {restaurant?.name?.[0]?.toUpperCase() ?? "Q"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                color: "var(--fg)",
              }}
            >
              {restaurant?.name || "—"}
            </div>
            <div
              style={{
                fontSize: 10,
                color: "var(--fg-3)",
                fontFamily: "var(--font-mono)",
              }}
            >
              {restaurant?.cuisine?.toUpperCase() || "RESTAURANT"}
            </div>
          </div>
          <Icon
            name="chevron-down"
            size={14}
            style={{
              color: "var(--fg-3)",
              flexShrink: 0,
              transition: "transform 0.15s",
              transform: restaurantDropdownOpen ? "rotate(180deg)" : "none",
            }}
          />
        </button>

        {restaurantDropdownOpen && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 4px)",
              left: 0,
              right: 0,
              background: "var(--surface)",
              border: "1px solid var(--hairline-2)",
              borderRadius: "var(--r-md)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              zIndex: 100,
              overflow: "hidden",
            }}
          >
            {/* Restaurant list */}
            {allRestaurants && allRestaurants.length > 0 && (
              <>
                <div style={{ padding: "6px 12px 4px", fontSize: 10, color: "var(--fg-4)", fontFamily: "var(--font-mono)", letterSpacing: "0.08em" }}>
                  YOUR RESTAURANTS
                </div>
                {allRestaurants.map((r) => {
                  const isActive = r.id === user?.restaurantId;
                  return (
                    <button
                      key={r.id}
                      onClick={() => !isActive && handleSwitchRestaurant(r.id)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "8px 12px",
                        fontSize: 13,
                        color: isActive ? "var(--fg)" : "var(--fg-2)",
                        background: isActive ? "var(--bg-2)" : "transparent",
                        border: "none",
                        cursor: isActive ? "default" : "pointer",
                        textAlign: "left",
                        borderBottom: "1px solid var(--hairline)",
                      }}
                    >
                      <div style={{
                        width: 22, height: 22, borderRadius: "var(--r-sm)",
                        background: isActive ? "var(--fg)" : "var(--bg-3)",
                        color: isActive ? "var(--bg)" : "var(--fg-3)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: "var(--font-serif)", fontSize: 13, flexShrink: 0,
                      }}>
                        {r.name[0]?.toUpperCase()}
                      </div>
                      <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {r.name}
                      </span>
                      {isActive && <Icon name="check" size={13} style={{ color: "var(--accent)", flexShrink: 0 }} />}
                    </button>
                  );
                })}
                <div style={{ height: 1, background: "var(--hairline-2)", margin: "2px 0" }} />
              </>
            )}

            {/* Quick links */}
            {[
              { label: "Settings", icon: "settings" as const, href: ROUTES.ADMIN.SETTINGS },
              { label: "Tables & QR codes", icon: "table" as const, href: ROUTES.ADMIN.TABLES },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setRestaurantDropdownOpen(false)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 12px", fontSize: 13, color: "var(--fg-2)",
                  textDecoration: "none", borderBottom: "1px solid var(--hairline)",
                }}
              >
                <Icon name={item.icon} size={14} />
                {item.label}
              </Link>
            ))}

            <button
              onClick={() => {
                if (restaurant) navigator.clipboard.writeText(`${window.location.origin}/menu/${restaurant.slug}`);
                setRestaurantDropdownOpen(false);
              }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", fontSize: 13, color: "var(--fg-2)",
                background: "transparent", border: "none", cursor: "pointer",
                textAlign: "left", borderBottom: "1px solid var(--hairline)",
              }}
            >
              <Icon name="copy" size={14} />
              Copy menu link
            </button>

            {/* Add restaurant */}
            <Link
              href="/onboarding"
              onClick={() => setRestaurantDropdownOpen(false)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", fontSize: 13,
                color: "var(--accent)", textDecoration: "none",
                fontWeight: 500,
              }}
            >
              <Icon name="plus" size={14} />
              Add restaurant
            </Link>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {navItems.map((item) => {
          const isActive = activeKey === item.key;
          return (
            <Link
              key={item.key}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: "var(--r-sm)",
                fontSize: 13,
                background: isActive ? "var(--surface)" : "transparent",
                color: isActive ? "var(--fg)" : "var(--fg-2)",
                fontWeight: isActive ? 500 : 400,
                border: isActive ? "1px solid var(--hairline)" : "1px solid transparent",
                textDecoration: "none",
                transition: "all 0.1s",
              }}
            >
              <Icon name={item.icon} size={15} />
              <span style={{ flex: 1 }}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Tonight summary */}
      <div
        style={{
          marginTop: "auto",
          padding: 12,
          background: "var(--bg-2)",
          borderRadius: "var(--r-md)",
          marginBottom: 12,
        }}
      >
        <div style={{ fontSize: 11, color: "var(--fg-3)", marginBottom: 4 }}>Today</div>
        <div
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 22,
            lineHeight: 1,
          }}
        >
          {statsData ? `$${statsData.todayRevenue.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}` : "—"}
        </div>
        <div style={{ fontSize: 11, color: "var(--fg-3)", marginTop: 2 }}>
          {statsData ? `${statsData.todayOrders} order${statsData.todayOrders !== 1 ? "s" : ""}` : "loading…"}
        </div>
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggle}
        title={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 10px",
          borderRadius: "var(--r-sm)",
          fontSize: 12,
          color: "var(--fg-3)",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          width: "100%",
          textAlign: "left",
          marginBottom: 2,
        }}
      >
        <Icon name={resolved === "dark" ? "sun" : "moon"} size={14} />
        <span>{resolved === "dark" ? "Light mode" : "Dark mode"}</span>
      </button>

      {/* Sign out */}
      <button
        onClick={handleSignOut}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 10px",
          borderRadius: "var(--r-sm)",
          fontSize: 12,
          color: "var(--fg-3)",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          width: "100%",
          textAlign: "left",
        }}
      >
        <Icon name="log-out" size={14} />
        <span>Sign out</span>
        {user && (
          <span
            style={{
              marginLeft: "auto",
              fontSize: 10,
              color: "var(--fg-4)",
              fontFamily: "var(--font-mono)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: 100,
            }}
          >
            {user.email}
          </span>
        )}
      </button>
    </aside>
  );
}
