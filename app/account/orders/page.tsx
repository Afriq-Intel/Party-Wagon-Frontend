"use client";

import { RequireAuth } from "@/components/auth/RequireAuth";
import { CustomerOrdersPage } from "@/components/account/orders/CustomerOrdersPage";

export default function CustomerOrdersRoutePage() {
  return (
    <RequireAuth allowedRoles={["customer"]}>
      <CustomerOrdersPage />
    </RequireAuth>
  );
}
