"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { QUERY_KEYS } from "@/common/constants/query-keys";

/**
 * Subscribes to Supabase Realtime changes on the `orders` table and
 * invalidates the React Query orders list whenever INSERT / UPDATE / DELETE fires.
 *
 * Returns a cleanup function, but React handles lifecycle via useEffect.
 */
export function useRealtimeOrders(restaurantId: string | undefined) {
  const queryClient = useQueryClient();
  const channelRef = useRef<ReturnType<ReturnType<typeof getSupabaseBrowserClient>["channel"]> | null>(null);

  useEffect(() => {
    if (!restaurantId) return;

    const supabase = getSupabaseBrowserClient();
    const channelName = `orders-restaurant-${restaurantId}`;

    // Avoid duplicate subscriptions (StrictMode double-invoke)
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        () => {
          // Invalidate both live orders list and history
          queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORDERS.LIST });
          queryClient.invalidateQueries({ queryKey: ["orders", "history"] });
          queryClient.invalidateQueries({ queryKey: ["orders", "stats"] });
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [restaurantId, queryClient]);
}
