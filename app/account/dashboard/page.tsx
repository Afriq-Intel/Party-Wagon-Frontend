"use client";

import { RequireAuth } from "@/components/auth/RequireAuth";
import { CustomerDashboard } from "@/components/account/dashboard/CustomerDashboard";

export default function CustomerDashboardPage() {
  return (
    <RequireAuth allowedRoles={["customer"]}>
      <CustomerDashboard />
    </RequireAuth>
  );
}
