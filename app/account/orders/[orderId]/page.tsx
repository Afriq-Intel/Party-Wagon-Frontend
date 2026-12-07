"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CustomerOrderDetailsPage } from "@/components/account/orders/CustomerOrderDetailsPage";

function OrderDetailsFallback() {
  return (
    <main className="mx-auto flex w-full min-w-0 max-w-[1100px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
      <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-2xl border border-black/5 bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-midnight-party/15 border-t-midnight-party" />
        <p className="font-outfit text-sm text-midnight-party/60">Loading your order…</p>
      </div>
    </main>
  );
}

/**
 * `useParams()` suspends while the dynamic segment resolves, so it stays in
 * its own component behind a Suspense boundary (Cache Components blocks
 * prerendering otherwise).
 */
function CustomerOrderDetailsContent() {
  const params = useParams<{ orderId: string }>();

  return (
    <RequireAuth allowedRoles={["customer"]}>
      <CustomerOrderDetailsPage orderId={params.orderId} />
    </RequireAuth>
  );
}

export default function CustomerOrderDetailsRoutePage() {
  return (
    <Suspense fallback={<OrderDetailsFallback />}>
      <CustomerOrderDetailsContent />
    </Suspense>
  );
}
