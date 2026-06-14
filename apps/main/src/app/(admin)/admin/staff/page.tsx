"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Spinner } from "@/components/ui/spinner";

type StaffRole = "admin" | "staff";

interface StaffMember {
  id: string;
  email: string;
  fullName: string | null;
  role: StaffRole;
  createdAt: string;
}

const ROLE_COLORS = {
  admin: "warn" as const,
  staff: "default" as const,
  owner: "ok" as const,
};

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  staff: "Staff",
  owner: "Owner",
};

export default function StaffPage() {
  const queryClient = useQueryClient();
  const [showInvite, setShowInvite] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTargetStaff, setDeleteTargetStaff] = useState<StaffMember | null>(null);

  // Invite form
  const [inviteFullName, setInviteFullName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePassword, setInvitePassword] = useState("");
  const [inviteRole, setInviteRole] = useState<StaffRole>("staff");
  const [inviteError, setInviteError] = useState("");

  // Edit role
  const [editRole, setEditRole] = useState<StaffRole>("staff");

  const { data: staff = [], isLoading } = useQuery<StaffMember[]>({
    queryKey: QUERY_KEYS.STAFF.LIST,
    queryFn: async () => {
      const { data } = await api.get<{ staff: StaffMember[] }>("/staff");
      return data.staff;
    },
  });

  const selected = staff.find((s) => s.id === selectedId) || null;

  function selectMember(m: StaffMember) {
    setSelectedId(m.id);
    setEditRole(m.role);
  }

  const inviteMutation = useMutation({
    mutationFn: async () => {
      await api.post("/staff", {
        email: inviteEmail,
        password: invitePassword,
        fullName: inviteFullName,
        role: inviteRole,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STAFF.LIST });
      setShowInvite(false);
      setInviteFullName("");
      setInviteEmail("");
      setInvitePassword("");
      setInviteRole("staff");
      setInviteError("");
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      setInviteError(err?.response?.data?.error || "Failed to add staff member");
    },
  });

  const updateRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: StaffRole }) => {
      await api.patch(`/staff/${id}`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STAFF.LIST });
    },
  });

  const removeMember = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/staff/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STAFF.LIST });
      setSelectedId(null);
      setDeleteTargetStaff(null);
    },
  });

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Topbar */}
      <div
        className="page-topbar"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 28px",
          borderBottom: "1px solid var(--hairline)",
          flexShrink: 0,
        }}
      >
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 32, margin: 0, lineHeight: 1 }}>Staff</h1>
          <div style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 4 }}>
            {staff.length} team member{staff.length !== 1 ? "s" : ""}
          </div>
        </div>
        <Button variant="primary" size="sm" onClick={() => { setShowInvite(true); setSelectedId(null); }}>
          <Icon name="plus" size={14} />
          Add member
        </Button>
      </div>

      {/* Panel backdrop for tablet/mobile */}
      <div
        className={"panel-backdrop" + (selected || showInvite ? " open" : "")}
        onClick={() => { setSelectedId(null); setShowInvite(false); }}
      />

      {/* Content */}
      <div className="staff-content-grid" style={{ flex: 1, display: "grid", gridTemplateColumns: selected || showInvite ? "1fr 360px" : "1fr", minHeight: 0, position: "relative" }}>
        {/* List */}
        <div style={{ overflow: "auto", padding: "0 28px" }}>
          {isLoading ? (
            <div>
              {/* Table header skeleton */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 80px 90px",
                  gap: 12,
                  padding: "16px 0 10px",
                  borderBottom: "1px solid var(--hairline)",
                }}
              >
                {[50, 40, 35, 45].map((w, i) => (
                  <Skeleton key={i} width={w} height={11} radius="var(--r-sm)" />
                ))}
              </div>
              {/* Row skeletons */}
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 80px 90px",
                    gap: 12,
                    alignItems: "center",
                    height: 56,
                    borderBottom: "1px solid var(--hairline)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Skeleton width={34} height={34} radius="50%" style={{ flexShrink: 0 }} />
                    <Skeleton width="55%" height={13} radius="var(--r-sm)" />
                  </div>
                  <Skeleton width="70%" height={13} radius="var(--r-sm)" />
                  <Skeleton width={52} height={20} radius={999} style={{ margin: "0 auto" }} />
                  <Skeleton width={70} height={11} radius="var(--r-sm)" style={{ marginLeft: "auto" }} />
                </div>
              ))}
            </div>
          ) : staff.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                padding: "80px 0",
                color: "var(--fg-4)",
              }}
            >
              <Icon name="users" size={40} />
              <div style={{ fontSize: 15, color: "var(--fg-3)", fontWeight: 500 }}>No staff members yet</div>
              <div style={{ fontSize: 13, color: "var(--fg-4)" }}>Add admins and kitchen staff who need access.</div>
              <Button variant="default" size="sm" style={{ marginTop: 8 }} onClick={() => setShowInvite(true)}>
                <Icon name="plus" size={14} /> Add first member
              </Button>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr
                  style={{
                    color: "var(--fg-3)",
                    fontSize: 11,
                    letterSpacing: "0.08em",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <th style={{ textAlign: "left", padding: "16px 0 10px", fontWeight: 400 }}>NAME</th>
                  <th className="staff-email-col" style={{ textAlign: "left", padding: "16px 0 10px", fontWeight: 400 }}>EMAIL</th>
                  <th style={{ textAlign: "center", padding: "16px 12px 10px", fontWeight: 400, width: 80 }}>ROLE</th>
                  <th style={{ textAlign: "right", padding: "16px 0 10px", fontWeight: 400, width: 90 }}>JOINED</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((member) => {
                  const isSelected = member.id === selectedId;
                  return (
                    <tr
                      key={member.id}
                      onClick={() => selectMember(member)}
                      style={{
                        borderTop: "1px solid var(--hairline)",
                        cursor: "pointer",
                        background: isSelected ? "var(--surface)" : "transparent",
                        transition: "background 0.1s",
                      }}
                    >
                      <td style={{ padding: "14px 0" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: "50%",
                              background: "var(--accent-soft)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontFamily: "var(--font-serif)",
                              fontSize: 15,
                              color: "var(--accent)",
                              flexShrink: 0,
                            }}
                          >
                            {(member.fullName || member.email)[0].toUpperCase()}
                          </div>
                          <span style={{ fontWeight: isSelected ? 500 : 400 }}>
                            {member.fullName || "—"}
                          </span>
                        </div>
                      </td>
                      <td className="staff-email-col" style={{ padding: "14px 0", color: "var(--fg-3)" }}>{member.email}</td>
                      <td style={{ padding: "14px 12px", textAlign: "center" }}>
                        <Badge variant={ROLE_COLORS[member.role]} dot>
                          {ROLE_LABELS[member.role]}
                        </Badge>
                      </td>
                      <td style={{ padding: "14px 0", textAlign: "right", color: "var(--fg-3)", fontFamily: "var(--font-mono)", fontSize: 11 }}>
                        {new Date(member.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Invite panel */}
        {showInvite && (
          <div
            className="staff-panel open"
            style={{
              borderLeft: "1px solid var(--hairline)",
              overflow: "auto",
              padding: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>
                ADD MEMBER
              </span>
              <button
                onClick={() => setShowInvite(false)}
                style={{ padding: 6, borderRadius: "var(--r-sm)", border: "1px solid var(--hairline)", background: "transparent", cursor: "pointer", color: "var(--fg-3)" }}
              >
                <Icon name="x" size={14} />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Full name
                </label>
                <Input
                  value={inviteFullName}
                  onChange={(e) => setInviteFullName(e.target.value)}
                  placeholder="Jane Smith"
                  autoFocus
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Email
                </label>
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="jane@example.com"
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Temporary password
                </label>
                <PasswordInput
                  value={invitePassword}
                  onChange={(e) => setInvitePassword(e.target.value)}
                  placeholder="Min. 8 characters"
                />
                <div style={{ fontSize: 11, color: "var(--fg-4)", marginTop: 4 }}>
                  Share this with the staff member. They can change it after signing in.
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Role
                </label>
                <Select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as StaffRole)}
                >
                  <option value="staff">Staff — kitchen display only</option>
                  <option value="admin">Admin — full menu &amp; order access</option>
                </Select>
              </div>

              {inviteError && (
                <div style={{ fontSize: 12, color: "var(--danger)", padding: "8px 12px", background: "oklch(0.55 0.18 25 / 0.08)", borderRadius: "var(--r-sm)" }}>
                  {inviteError}
                </div>
              )}

              <Button
                variant="primary"
                onClick={() => inviteMutation.mutate()}
                disabled={inviteMutation.isPending || !inviteEmail || !invitePassword || !inviteFullName}
                style={{ marginTop: 4 }}
              >
                {inviteMutation.isPending ? "Adding…" : "Add member"}
              </Button>
            </div>

            {/* Role legend */}
            <div
              style={{
                marginTop: 28,
                padding: 14,
                background: "var(--bg-2)",
                borderRadius: "var(--r-md)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--fg-3)", letterSpacing: "0.1em", marginBottom: 2 }}>
                ROLE PERMISSIONS
              </div>
              {[
                { role: "Staff", desc: "View orders, update order status. Kitchen screen only." },
                { role: "Admin", desc: "Everything Staff can do, plus manage menu and tables." },
                { role: "Owner", desc: "Full access including staff management and settings." },
              ].map(({ role, desc }) => (
                <div key={role} style={{ display: "flex", gap: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, minWidth: 44, color: "var(--fg-2)" }}>{role}</span>
                  <span style={{ fontSize: 12, color: "var(--fg-3)", lineHeight: 1.4 }}>{desc}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Edit panel */}
        {selected && !showInvite && (
          <div
            className="staff-panel open"
            style={{
              borderLeft: "1px solid var(--hairline)",
              overflow: "auto",
              padding: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>
                EDIT MEMBER
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => setDeleteTargetStaff(selected)}
                    disabled={removeMember.isPending && deleteTargetStaff?.id === selected.id}
                    style={{ padding: 6, borderRadius: "var(--r-sm)", border: "1px solid var(--hairline)", background: "transparent", cursor: (removeMember.isPending && deleteTargetStaff?.id === selected.id) ? "not-allowed" : "pointer", color: "var(--danger)" }}
                  >
                    {removeMember.isPending && deleteTargetStaff?.id === selected.id ? <Spinner size={14} /> : <Icon name="trash" size={14} />}
                  </button>
                <button
                  onClick={() => setSelectedId(null)}
                  style={{ padding: 6, borderRadius: "var(--r-sm)", border: "1px solid var(--hairline)", background: "transparent", cursor: "pointer", color: "var(--fg-3)" }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            </div>

            {/* Avatar + info */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "20px 0 24px", borderBottom: "1px solid var(--hairline)" }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "var(--accent-soft)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-serif)",
                  fontSize: 28,
                  color: "var(--accent)",
                }}
              >
                {(selected.fullName || selected.email)[0].toUpperCase()}
              </div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, letterSpacing: "-0.02em" }}>
                {selected.fullName || "—"}
              </div>
              <div style={{ fontSize: 13, color: "var(--fg-3)" }}>{selected.email}</div>
              <Badge variant={ROLE_COLORS[selected.role]} dot>{ROLE_LABELS[selected.role]}</Badge>
            </div>

            {/* Change role */}
            <div style={{ marginTop: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                Role
              </label>
              <Select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as StaffRole)}
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </Select>
              <Button
                variant="primary"
                style={{ marginTop: 10, width: "100%" }}
                disabled={editRole === selected.role || updateRole.isPending}
                onClick={() => updateRole.mutate({ id: selected.id, role: editRole })}
              >
                {updateRole.isPending ? "Saving…" : "Save role"}
              </Button>
            </div>

            {/* Login info */}
            <div
              style={{
                marginTop: 24,
                padding: 14,
                background: "var(--bg-2)",
                borderRadius: "var(--r-md)",
              }}
            >
              <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--fg-3)", letterSpacing: "0.1em", marginBottom: 8 }}>
                SIGN-IN INFO
              </div>
              <div style={{ fontSize: 12, color: "var(--fg-3)", lineHeight: 1.5 }}>
                Staff sign in at{" "}
                <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg-2)" }}>/auth/login</span>{" "}
                with their email and password.
                {selected.role === "staff" && (
                  <> After login they&apos;ll see the kitchen orders screen.</>
                )}
                {selected.role === "admin" && (
                  <> After login they&apos;ll have full dashboard access.</>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTargetStaff}
        onClose={() => setDeleteTargetStaff(null)}
        onConfirm={() => {
          if (deleteTargetStaff) removeMember.mutate(deleteTargetStaff.id);
        }}
        title="Remove Staff Member"
        description={`Are you sure you want to remove ${deleteTargetStaff?.fullName || deleteTargetStaff?.email}? This cannot be undone.`}
        confirmText="Remove Member"
        isLoading={removeMember.isPending}
      />
    </div>
  );
}
