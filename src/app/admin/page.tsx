import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminPortalClient } from "@/components/AdminPortalClient";
import { PageShellFallback } from "@/components/PageShellFallback";

async function AdminGate() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return <AdminPortalClient />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <AdminGate />
    </Suspense>
  );
}
