"use client";

import { useState } from "react";
import { AdminSidebar } from "@/common/components/admin-sidebar";
import { Icon } from "@/components/ui/icon";
import { Wordmark } from "@/components/ui/wordmark";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{ display: "flex", height: "100dvh", overflow: "hidden", flexDirection: "column" }}>
      {/* mobile topbar */}
      <div
        className="mobile-topbar"
        style={{
          borderBottom: "1px solid var(--hairline)",
          background: "var(--bg)",
          padding: "0 16px",
          height: 52,
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <button
          onClick={() => setSidebarOpen(true)}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 8, marginLeft: -8 }}
        >
          <Icon name="menu" size={20} />
        </button>
        <Wordmark size={18} />
      </div>

      {/* desktop+mobile layout */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <div
          className={"sidebar-backdrop" + (sidebarOpen ? " open" : "")}
          onClick={() => setSidebarOpen(false)}
        />
        <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main style={{ flex: 1, overflow: "auto", overflowX: "hidden", display: "flex", flexDirection: "column", minWidth: 0 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
