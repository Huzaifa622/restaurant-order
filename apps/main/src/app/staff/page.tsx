import { redirect } from "next/navigation";
import { ROUTES } from "@/common/constants/routes";

export default function StaffPage() {
  redirect(ROUTES.STAFF.ORDERS);
}
