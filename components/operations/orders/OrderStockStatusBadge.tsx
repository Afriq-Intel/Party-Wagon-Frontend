import { operationsInventoryStockStatusLabel } from "@/lib/data/operations-inventory";
import type { OperationsInventoryStockStatus } from "@/types/operations-inventory";

export function OrderStockStatusBadge({
  status,
}: {
  status: OperationsInventoryStockStatus;
}) {
  const styles: Record<OperationsInventoryStockStatus, string> = {
    available: "bg-blue-lagoon/15 text-midnight-party",
    insufficient: "bg-radiant-rose/12 text-radiant-rose",
    unknown: "bg-lemon-twist/25 text-midnight-party",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 font-outfit text-[11px] font-semibold ${styles[status]}`}
    >
      {operationsInventoryStockStatusLabel(status)}
    </span>
  );
}
