import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ROUTES } from "@/common/constants/routes";
import { UserProvider } from "@/providers/user-provider";
import { AdminShell } from "@/common/components/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session.user) {
    redirect(ROUTES.AUTH.LOGIN);
  }

  if (session.user.role === "staff") {
    redirect(ROUTES.STAFF.ORDERS);
  }

  return (
    <UserProvider>
      <AdminShell>{children}</AdminShell>
    </UserProvider>
  );
}
