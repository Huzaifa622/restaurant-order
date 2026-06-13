import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ROUTES } from "@/common/constants/routes";

export default async function RootPage() {
  const session = await getSession();

  if (session.user) {
    if (session.user.role === "staff") redirect(ROUTES.STAFF.ORDERS);
    redirect(ROUTES.ADMIN.ORDERS);
  }

  redirect(ROUTES.AUTH.LOGIN);
}
