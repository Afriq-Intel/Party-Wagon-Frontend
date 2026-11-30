import { operationsInventoryAlertStatusLabel } from "@/lib/data/operations-inventory";
import type { OperationsInventoryAlertStatus } from "@/types/operations-inventory";

export function InventoryStockStatusBadge({
  status,
}: {
  status: OperationsInventoryAlertStatus;
}) {
  const styles: Record<OperationsInventoryAlertStatus, string> = {
    healthy: "bg-blue-lagoon/15 text-midnight-party",
    low: "bg-lemon-twist/30 text-midnight-party",
    critical: "bg-radiant-rose/12 text-radiant-rose",
    out_of_stock: "bg-midnight-party/10 text-midnight-party",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 font-outfit text-[11px] font-semibold ${styles[status]}`}
    >
      {operationsInventoryAlertStatusLabel(status)}
    </span>
  );
}

export function InventoryAttentionBadge() {
  return (
    <span className="inline-flex rounded-full bg-radiant-rose/12 px-2.5 py-1 font-outfit text-[11px] font-semibold text-radiant-rose">
      Attention Required
    </span>
  );
}
