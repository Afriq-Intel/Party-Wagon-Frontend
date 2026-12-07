"use client";

import { RequireAuth } from "@/components/auth/RequireAuth";
import { CustomerPartyPlansPage } from "@/components/account/plans/CustomerPartyPlansPage";

export default function CustomerPartyPlansRoutePage() {
  return (
    <RequireAuth allowedRoles={["customer"]}>
      <CustomerPartyPlansPage />
    </RequireAuth>
  );
}
