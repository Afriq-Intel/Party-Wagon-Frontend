import { operationsOrderStatusLabel } from "@/lib/data/operations-orders";
import type { OperationsOrderStatus } from "@/types/operations-orders";

export function OrderStatusBadge({
  status,
}: {
  status: OperationsOrderStatus;
}) {
  const styles: Record<OperationsOrderStatus, string> = {
    awaiting_review: "bg-lemon-twist/25 text-midnight-party",
    needs_attention: "bg-lilac-luster/15 text-lilac-luster",
    approved: "bg-blue-lagoon/15 text-midnight-party",
    rejected: "bg-radiant-rose/12 text-radiant-rose",
    cancelled: "bg-midnight-party/10 text-midnight-party/70",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 font-outfit text-[11px] font-semibold ${styles[status]}`}
    >
      {operationsOrderStatusLabel(status)}
    </span>
  );
}
