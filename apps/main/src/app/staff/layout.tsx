import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ROUTES } from "@/common/constants/routes";
import { UserProvider } from "@/providers/user-provider";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session.user) {
    redirect(ROUTES.AUTH.LOGIN);
  }

  // Owners and admins have their own dashboard — keep staff layout for kitchen role only
  if (session.user.role !== "staff") {
    redirect(ROUTES.ADMIN.ORDERS);
  }

  return <UserProvider>{children}</UserProvider>;
}
