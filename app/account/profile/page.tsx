"use client";

import { RequireAuth } from "@/components/auth/RequireAuth";
import { CustomerProfilePage } from "@/components/account/profile/CustomerProfilePage";

export default function CustomerProfileRoutePage() {
  return (
    <RequireAuth allowedRoles={["customer"]}>
      <CustomerProfilePage />
    </RequireAuth>
  );
}
