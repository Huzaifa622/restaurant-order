"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { ROUTES } from "@/common/constants/routes";
import { Spinner } from "@/components/ui/spinner";
import api from "@/lib/axios";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    async function checkAuth() {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error || !session?.user) {
          router.replace(ROUTES.AUTH.LOGIN);
          return;
        }

        // Verify iron-session is still active
        try {
          await api.get("/auth/me");
          
          // Fetch the user's role from the profiles table
          const { data: profileData } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .single();

          const profile = profileData as { role?: string } | null;

          if (profile?.role === "staff") {
            router.replace(ROUTES.STAFF.ORDERS);
          } else {
            router.replace(ROUTES.ADMIN.ORDERS);
          }
        } catch (meErr) {
          await supabase.auth.signOut();
          router.replace(ROUTES.AUTH.LOGIN);
        }
      } catch (err) {
        router.replace(ROUTES.AUTH.LOGIN);
      }
    }

    checkAuth();
  }, [router]);

  return (
    <div style={{ height: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
      <Spinner size={24} />
    </div>
  );
}
