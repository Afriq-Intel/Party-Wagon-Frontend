import { Suspense } from "react";
import { OperationsInventoryPage } from "@/components/operations/inventory/OperationsInventoryPage";

function InventoryFallback() {
  return (
    <main
      className="mx-auto flex w-full min-w-0 max-w-[1400px] flex-1 flex-col items-center justify-center gap-3 px-4 py-16"
      aria-busy="true"
    >
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-midnight-party/15 border-t-midnight-party"
        aria-hidden="true"
      />
      <p className="font-outfit text-sm text-midnight-party/60">
        Loading inventory…
      </p>
    </main>
  );
}

export default function OperationsInventoryRoutePage() {
  return (
    <Suspense fallback={<InventoryFallback />}>
      <OperationsInventoryPage />
    </Suspense>
  );
}
