import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { adminHref } from "@/lib/admin-path";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect(adminHref("/login"));
  }

  return <AdminShell user={session.user}>{children}</AdminShell>;
}
