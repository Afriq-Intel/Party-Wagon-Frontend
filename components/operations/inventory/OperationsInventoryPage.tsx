"use client";

import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import {
  OPERATIONS_INVENTORY_DEFAULT_THRESHOLD_RATIO,
  OPERATIONS_INVENTORY_PAGE_SIZE,
  operationsInventoryAlertStatusLabel,
} from "@/lib/data/operations-inventory";
import {
  filterOperationsInventory,
  paginateOperationsInventory,
} from "@/lib/operations/filter-inventory";
import { useOperationsInventory } from "@/lib/operations/use-operations-inventory";
import type { OperationsInventoryAlertStatus } from "@/types/operations-inventory";
import {
  InventoryAttentionBadge,
  InventoryStockStatusBadge,
} from "./InventoryStockStatusBadge";

const cardClass =
  "rounded-2xl border border-black/5 bg-white shadow-[0_10px_28px_rgba(51,16,56,0.05)]";

const STATUS_FILTERS: Array<
  OperationsInventoryAlertStatus | "all" | "attention"
> = ["all", "attention", "low", "critical", "out_of_stock", "healthy"];

function formatUpdatedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function statusFilterLabel(
  status: OperationsInventoryAlertStatus | "all" | "attention",
): string {
  if (status === "all") return "All stock statuses";
  if (status === "attention") return "Attention required";
  return operationsInventoryAlertStatusLabel(status);
}

function parseInventoryStatusParam(
  value: string | null,
): OperationsInventoryAlertStatus | "all" | "attention" {
  if (
    value === "attention" ||
    value === "low" ||
    value === "critical" ||
    value === "out_of_stock" ||
    value === "healthy" ||
    value === "all"
  ) {
    return value;
  }
  return "all";
}

export function OperationsInventoryPage() {
  const searchId = useId();
  const statusId = useId();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { rows, summary, ready } = useOperationsInventory();

  const statusFromQuery = parseInventoryStatusParam(
    searchParams.get("status"),
  );

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<
    OperationsInventoryAlertStatus | "all" | "attention"
  >(statusFromQuery);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStatus(statusFromQuery);
    setPage(1);
  }, [statusFromQuery]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(timer);
  }, [ready]);

  const filtered = useMemo(
    () => filterOperationsInventory(rows, { search, status }),
    [rows, search, status],
  );

  const paged = paginateOperationsInventory(
    filtered,
    page,
    OPERATIONS_INVENTORY_PAGE_SIZE,
  );

  useEffect(() => {
    if (page > paged.totalPages) {
      setPage(paged.totalPages);
    }
  }, [page, paged.totalPages]);

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function updateStatus(
    value: OperationsInventoryAlertStatus | "all" | "attention",
  ) {
    setStatus(value);
    setPage(1);

    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete("status");
    } else {
      params.set("status", value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function clearFilters() {
    updateSearch("");
    updateStatus("all");
  }

  const rangeStart =
    paged.totalItems === 0 ? 0 : (paged.page - 1) * paged.pageSize + 1;
  const rangeEnd = Math.min(paged.page * paged.pageSize, paged.totalItems);
  const defaultPercent = Math.round(
    OPERATIONS_INVENTORY_DEFAULT_THRESHOLD_RATIO * 100,
  );

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-[1400px] flex-1 flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="font-outfit text-[11px] font-semibold uppercase tracking-[0.16em] text-midnight-party/45">
            Inventory
          </p>
          <h1 className="mt-1 font-oswald text-[1.7rem] font-bold uppercase leading-[1.05] tracking-wide text-midnight-party sm:text-[2rem]">
            Inventory &amp; Stock
          </h1>
          <p className="mt-1.5 max-w-2xl font-outfit text-[13px] leading-relaxed text-midnight-party/60 sm:text-[14px]">
            Track available stock across catalogue SKUs. Items at or below{" "}
            {defaultPercent}% of target stock (or a custom threshold) are flagged
            Attention Required so Ops can act before shortages hit fulfilment.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start">
          <div className="rounded-2xl border border-midnight-party/10 bg-white px-4 py-3">
            <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/55">
              Total products
            </p>
            <p className="mt-0.5 font-oswald text-2xl font-bold text-midnight-party">
              {String(summary.total).padStart(2, "0")}
            </p>
          </div>
          <div className="rounded-2xl border border-lemon-twist/40 bg-lemon-twist/15 px-4 py-3">
            <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/55">
              Low stock
            </p>
            <p className="mt-0.5 font-oswald text-2xl font-bold text-midnight-party">
              {String(summary.low).padStart(2, "0")}
            </p>
          </div>
          <div className="rounded-2xl border border-radiant-rose/25 bg-radiant-rose/10 px-4 py-3">
            <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/55">
              Critical
            </p>
            <p className="mt-0.5 font-oswald text-2xl font-bold text-midnight-party">
              {String(summary.critical).padStart(2, "0")}
            </p>
          </div>
          <div className="rounded-2xl border border-midnight-party/15 bg-midnight-party/[0.04] px-4 py-3">
            <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/55">
              Out of stock
            </p>
            <p className="mt-0.5 font-oswald text-2xl font-bold text-midnight-party">
              {String(summary.outOfStock).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      {summary.attentionRequired > 0 ? (
        <div
          role="status"
          className="flex gap-3 rounded-xl border border-radiant-rose/30 bg-radiant-rose/10 px-4 py-3.5"
        >
          <Boxes
            size={18}
            className="mt-0.5 shrink-0 text-radiant-rose"
            aria-hidden="true"
          />
          <div className="min-w-0 font-outfit text-[13px] text-midnight-party">
            <p className="font-semibold">
              {summary.attentionRequired} SKU
              {summary.attentionRequired === 1 ? "" : "s"} need attention
            </p>
            <p className="mt-1 leading-relaxed text-midnight-party/75">
              Stock is at or below the configured threshold. Review these rows
              before approving large orders. Inventory alerts are informational —
              they do not change order decisions.
            </p>
          </div>
        </div>
      ) : null}

      <section className={`${cardClass} p-4 sm:p-5`}>
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor={searchId}
              className="mb-1.5 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45"
            >
              Search
            </label>
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-midnight-party/40"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={search}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  updateSearch(event.target.value)
                }
                placeholder="Search by product, variant, SKU or ID"
                className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] py-2.5 pl-10 pr-3 font-outfit text-[13px] text-midnight-party outline-none transition placeholder:text-midnight-party/35 focus:border-lilac-luster/40 focus:bg-white"
              />
            </div>
          </div>

          <div className="lg:w-[240px]">
            <label
              htmlFor={statusId}
              className="mb-1.5 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45"
            >
              Stock status
            </label>
            <select
              id={statusId}
              value={status}
              onChange={(event) =>
                updateStatus(
                  event.target.value as
                    | OperationsInventoryAlertStatus
                    | "all"
                    | "attention",
                )
              }
              className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] px-3 py-2.5 font-outfit text-[13px] text-midnight-party outline-none transition focus:border-lilac-luster/40 focus:bg-white"
            >
              {STATUS_FILTERS.map((entry) => (
                <option key={entry} value={entry}>
                  {statusFilterLabel(entry)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className={`${cardClass} overflow-hidden`}>
        {loading || !ready ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 px-4 py-16">
            <div
              className="h-8 w-8 animate-spin rounded-full border-2 border-midnight-party/15 border-t-midnight-party"
              aria-hidden="true"
            />
            <p className="font-outfit text-sm text-midnight-party/60">
              Loading inventory…
            </p>
          </div>
        ) : paged.totalItems === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 px-4 py-16 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-offwhite text-midnight-party">
              <Boxes size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
                No inventory rows
              </p>
              <p className="mt-1 max-w-sm font-outfit text-[13px] text-midnight-party/55">
                Try a different search or clear filters to see mock stock levels.
              </p>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-1 rounded-full border border-midnight-party/15 px-4 py-2 font-outfit text-[12.5px] font-semibold text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-black/5 bg-[#fbf8fa]">
                    {[
                      "Product",
                      "SKU / ID",
                      "On hand",
                      "Threshold",
                      "Target",
                      "Status",
                      "Updated",
                    ].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-4 py-3 font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45 sm:px-5"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paged.items.map((row) => (
                    <tr
                      key={row.id}
                      className={`border-b border-black/5 last:border-b-0 ${
                        row.attentionRequired ? "bg-radiant-rose/[0.04]" : ""
                      }`}
                    >
                      <td className="px-4 py-3 sm:px-5">
                        <p className="font-outfit text-[13px] font-semibold text-midnight-party">
                          {row.productName}
                        </p>
                        <p className="mt-0.5 font-outfit text-[11.5px] text-midnight-party/50">
                          {row.variantName}
                        </p>
                        {row.attentionRequired ? (
                          <div className="mt-2">
                            <InventoryAttentionBadge />
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <p className="font-outfit text-[13px] tabular-nums text-midnight-party/80">
                          {row.sku}
                        </p>
                        <p className="mt-0.5 font-outfit text-[11px] text-midnight-party/45">
                          {row.productId}
                        </p>
                      </td>
                      <td
                        className={`px-4 py-3 font-outfit text-[13px] font-semibold tabular-nums sm:px-5 ${
                          row.attentionRequired
                            ? "text-radiant-rose"
                            : "text-midnight-party"
                        }`}
                      >
                        {row.quantityAvailable}
                      </td>
                      <td className="px-4 py-3 font-outfit text-[13px] tabular-nums text-midnight-party/75 sm:px-5">
                        {row.effectiveThreshold}
                        <span className="mt-0.5 block font-outfit text-[11px] text-midnight-party/45">
                          {row.stockThreshold == null
                            ? `${defaultPercent}% of target`
                            : "Custom"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-outfit text-[13px] tabular-nums text-midnight-party/70 sm:px-5">
                        {row.targetStock}
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <InventoryStockStatusBadge status={row.alertStatus} />
                      </td>
                      <td className="px-4 py-3 font-outfit text-[12.5px] text-midnight-party/55 sm:px-5">
                        {formatUpdatedAt(row.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-black/5 lg:hidden">
              {paged.items.map((row) => (
                <li
                  key={row.id}
                  className={`p-4 ${
                    row.attentionRequired ? "bg-radiant-rose/[0.04]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-outfit text-[14px] font-semibold text-midnight-party">
                        {row.productName}
                      </p>
                      <p className="mt-0.5 font-outfit text-[11.5px] text-midnight-party/50">
                        {row.variantName} · {row.sku}
                      </p>
                    </div>
                    <InventoryStockStatusBadge status={row.alertStatus} />
                  </div>
                  <p
                    className={`mt-2 font-outfit text-[13px] tabular-nums ${
                      row.attentionRequired
                        ? "font-semibold text-radiant-rose"
                        : "text-midnight-party/75"
                    }`}
                  >
                    On hand {row.quantityAvailable}
                    {" · "}
                    Threshold {row.effectiveThreshold}
                    {" · "}
                    Target {row.targetStock}
                  </p>
                  {row.attentionRequired ? (
                    <div className="mt-2">
                      <InventoryAttentionBadge />
                    </div>
                  ) : null}
                  <p className="mt-2 font-outfit text-[12px] text-midnight-party/50">
                    Updated {formatUpdatedAt(row.updatedAt)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-3 border-t border-black/5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="font-outfit text-[12.5px] text-midnight-party/55">
                Showing {rangeStart}–{rangeEnd} of {paged.totalItems}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={paged.page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex items-center gap-1 rounded-full border border-midnight-party/10 px-3 py-1.5 font-outfit text-[12px] font-semibold text-midnight-party transition enabled:hover:border-lilac-luster/40 enabled:hover:text-lilac-luster disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                  Previous
                </button>
                <span className="font-outfit text-[12px] text-midnight-party/50">
                  Page {paged.page} of {paged.totalPages}
                </span>
                <button
                  type="button"
                  disabled={paged.page >= paged.totalPages}
                  onClick={() =>
                    setPage((prev) => Math.min(paged.totalPages, prev + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-midnight-party/10 px-3 py-1.5 font-outfit text-[12px] font-semibold text-midnight-party transition enabled:hover:border-lilac-luster/40 enabled:hover:text-lilac-luster disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
