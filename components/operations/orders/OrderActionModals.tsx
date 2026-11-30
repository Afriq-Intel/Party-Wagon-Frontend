"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { operationsOrderStatusLabel } from "@/lib/data/operations-orders";
import type { OperationsOrder } from "@/types/operations-orders";
import { OrderStatusBadge } from "./OrderStatusBadge";

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onEscape);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-midnight-party/45"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[81] flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-black/5 bg-white shadow-[0_24px_60px_rgba(51,16,56,0.22)] sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-black/5 px-4 py-3.5 sm:px-5">
          <h2
            id={titleId}
            className="font-oswald text-[1.15rem] font-bold uppercase tracking-wide text-midnight-party"
          >
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-midnight-party/10 text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            <X size={16} aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          {children}
        </div>
      </div>
    </div>
  );
}

function OrderSummary({ order }: { order: OperationsOrder }) {
  return (
    <div className="rounded-xl border border-black/5 bg-[#fbf8fa] px-3.5 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-outfit text-[13px] font-semibold text-midnight-party">
          {order.reference}
        </p>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-1 font-outfit text-[12.5px] text-midnight-party/55">
        {order.customer.name} · {order.customer.phone}
      </p>
      <p className="mt-1 font-outfit text-[11.5px] text-midnight-party/45">
        Current status: {operationsOrderStatusLabel(order.status)}
      </p>
    </div>
  );
}

export function ApproveOrderModal({
  order,
  onClose,
  onConfirm,
}: {
  order: OperationsOrder;
  onClose: () => void;
  onConfirm: (notes?: string) => void;
}) {
  const notesId = useId();
  const [notes, setNotes] = useState("");

  return (
    <ModalShell title="Approve order" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <OrderSummary order={order} />
        <p className="font-outfit text-[13px] leading-relaxed text-midnight-party/70">
          Approving marks this paid order ready for fulfilment in the mock Ops
          queue. Delivery time confirmation and driver assignment stay for later
          workflows.
        </p>
        <div>
          <label
            htmlFor={notesId}
            className="mb-1.5 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45"
          >
            Review notes (optional)
          </label>
          <textarea
            id={notesId}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            placeholder="Optional note for fulfilment"
            className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] px-3 py-2.5 font-outfit text-[13px] text-midnight-party outline-none transition placeholder:text-midnight-party/35 focus:border-lilac-luster/40 focus:bg-white"
          />
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-black/5 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-midnight-party/15 px-4 py-2.5 font-outfit text-[13px] font-semibold text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(notes.trim() || undefined)}
            className="rounded-full bg-midnight-party px-4 py-2.5 font-outfit text-[13px] font-semibold text-white transition hover:bg-lilac-luster"
          >
            Approve order
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function RejectOrderModal({
  order,
  onClose,
  onConfirm,
}: {
  order: OperationsOrder;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const reasonId = useId();
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Add a rejection reason before continuing.");
      return;
    }
    onConfirm(trimmed);
  }

  return (
    <ModalShell title="Reject order" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <OrderSummary order={order} />
        <p className="font-outfit text-[13px] leading-relaxed text-midnight-party/70">
          Rejecting moves the order into history. Refunds and customer messaging
          are not simulated in this mock.
        </p>
        <div>
          <label
            htmlFor={reasonId}
            className="mb-1.5 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45"
          >
            Rejection reason
          </label>
          <textarea
            id={reasonId}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError(null);
            }}
            rows={3}
            required
            placeholder="Why is this order being rejected?"
            className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] px-3 py-2.5 font-outfit text-[13px] text-midnight-party outline-none transition placeholder:text-midnight-party/35 focus:border-lilac-luster/40 focus:bg-white"
          />
          {error ? (
            <p className="mt-1.5 font-outfit text-[12px] text-radiant-rose">
              {error}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-black/5 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-midnight-party/15 px-4 py-2.5 font-outfit text-[13px] font-semibold text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full border border-radiant-rose/30 bg-radiant-rose px-4 py-2.5 font-outfit text-[13px] font-semibold text-white transition hover:bg-radiant-rose/90"
          >
            Reject order
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function FlagOrderAttentionModal({
  order,
  onClose,
  onConfirm,
}: {
  order: OperationsOrder;
  onClose: () => void;
  onConfirm: (notes?: string) => void;
}) {
  const notesId = useId();
  const [notes, setNotes] = useState("");

  return (
    <ModalShell title="Flag for attention" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <OrderSummary order={order} />
        <p className="font-outfit text-[13px] leading-relaxed text-midnight-party/70">
          Moves the order to Needs attention while keeping it in the review
          queue.
        </p>
        <div>
          <label
            htmlFor={notesId}
            className="mb-1.5 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45"
          >
            Attention note (optional)
          </label>
          <textarea
            id={notesId}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            placeholder="What needs checking?"
            className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] px-3 py-2.5 font-outfit text-[13px] text-midnight-party outline-none transition placeholder:text-midnight-party/35 focus:border-lilac-luster/40 focus:bg-white"
          />
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-black/5 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-midnight-party/15 px-4 py-2.5 font-outfit text-[13px] font-semibold text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(notes.trim() || undefined)}
            className="rounded-full border border-lilac-luster/40 bg-lilac-luster px-4 py-2.5 font-outfit text-[13px] font-semibold text-white transition hover:bg-midnight-party"
          >
            Flag order
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
