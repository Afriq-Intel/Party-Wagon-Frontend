"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  History,
  Eye,
  Search,
} from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import {
  formatOperationsOrderDate,
  formatOperationsOrderMoney,
  OPERATIONS_ORDER_HISTORY_STATUSES,
  OPERATIONS_ORDERS_PAGE_SIZE,
  operationsOrderStatusLabel,
} from "@/lib/data/operations-orders";
import {
  filterOperationsOrders,
  filterOrdersForHistory,
  paginateOperationsOrders,
} from "@/lib/operations/filter-orders";
import { useOperationsOrders } from "@/lib/operations/orders-context";
import type { OperationsOrderStatus } from "@/types/operations-orders";
import { OrderStatusBadge } from "./OrderStatusBadge";

const cardClass =
  "rounded-2xl border border-black/5 bg-white shadow-[0_10px_28px_rgba(51,16,56,0.05)]";

export function OperationsOrderHistoryPage() {
  const router = useRouter();
  const searchId = useId();
  const statusId = useId();
  const { orders, ready, totalCount } = useOperationsOrders();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OperationsOrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(timer);
  }, [ready]);

  const historyOrders = useMemo(
    () => filterOrdersForHistory(orders),
    [orders],
  );

  const filtered = filterOperationsOrders(historyOrders, {
    search,
    status:
      status === "all" ||
      status === "approved" ||
      status === "rejected" ||
      status === "cancelled"
        ? status
        : "all",
  });

  const paged = paginateOperationsOrders(
    filtered,
    page,
    OPERATIONS_ORDERS_PAGE_SIZE,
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

  function updateStatus(value: OperationsOrderStatus | "all") {
    setStatus(value);
    setPage(1);
  }

  function clearFilters() {
    updateSearch("");
    updateStatus("all");
  }

  const rangeStart =
    paged.totalItems === 0 ? 0 : (paged.page - 1) * paged.pageSize + 1;
  const rangeEnd = Math.min(paged.page * paged.pageSize, paged.totalItems);

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-[1400px] flex-1 flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="font-outfit text-[11px] font-semibold uppercase tracking-[0.16em] text-midnight-party/45">
            Orders
          </p>
          <h1 className="mt-1 font-oswald text-[1.7rem] font-bold uppercase leading-[1.05] tracking-wide text-midnight-party sm:text-[2rem]">
            Order history
          </h1>
          <p className="mt-1.5 max-w-2xl font-outfit text-[13px] leading-relaxed text-midnight-party/60 sm:text-[14px]">
            Approved, rejected, and cancelled mock orders. Open any row to see
            the full review record.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 self-start">
          <div className="rounded-2xl border border-midnight-party/10 bg-white px-4 py-3">
            <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/55">
              History rows
            </p>
            <p className="mt-0.5 font-oswald text-2xl font-bold text-midnight-party">
              {historyOrders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-midnight-party/10 bg-white px-4 py-3">
            <p className="font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/55">
              All orders
            </p>
            <p className="mt-0.5 font-oswald text-2xl font-bold text-midnight-party">
              {totalCount}
            </p>
          </div>
        </div>
      </div>

      <section className={`${cardClass} p-4 sm:p-5`}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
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
                placeholder="Search by reference, customer, phone, city or payment ref"
                className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] py-2.5 pl-10 pr-3 font-outfit text-[13px] text-midnight-party outline-none transition placeholder:text-midnight-party/35 focus:border-lilac-luster/40 focus:bg-white"
              />
            </div>
          </div>

          <div className="lg:w-[240px]">
            <label
              htmlFor={statusId}
              className="mb-1.5 block font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party/45"
            >
              Status
            </label>
            <select
              id={statusId}
              value={status}
              onChange={(event) =>
                updateStatus(
                  event.target.value as OperationsOrderStatus | "all",
                )
              }
              className="w-full rounded-xl border border-midnight-party/10 bg-[#fbf8fa] px-3 py-2.5 font-outfit text-[13px] text-midnight-party outline-none transition focus:border-lilac-luster/40 focus:bg-white"
            >
              <option value="all">All history statuses</option>
              {OPERATIONS_ORDER_HISTORY_STATUSES.map((entry) => (
                <option key={entry} value={entry}>
                  {operationsOrderStatusLabel(entry)}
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
              Loading history…
            </p>
          </div>
        ) : paged.totalItems === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 px-4 py-16 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-offwhite text-midnight-party">
              <History size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party">
                No history yet
              </p>
              <p className="mt-1 max-w-sm font-outfit text-[13px] text-midnight-party/55">
                Approved and rejected orders appear here after Ops review.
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
                      "Order",
                      "Customer",
                      "Total",
                      "Updated",
                      "Status",
                      "Actions",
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
                  {paged.items.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-black/5 last:border-b-0"
                    >
                      <td className="px-4 py-3 sm:px-5">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/operations/orders/review/${order.id}`,
                            )
                          }
                          className="min-w-0 text-left transition hover:opacity-80"
                        >
                          <span className="block font-outfit text-[13px] font-semibold text-midnight-party">
                            {order.reference}
                          </span>
                          <span className="mt-0.5 block font-outfit text-[11.5px] text-midnight-party/45">
                            {order.address.city}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <p className="font-outfit text-[13px] text-midnight-party/80">
                          {order.customer.name}
                        </p>
                        <p className="mt-0.5 font-outfit text-[12px] text-midnight-party/50">
                          {order.customer.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-outfit text-[13px] font-semibold tabular-nums text-midnight-party sm:px-5">
                        {formatOperationsOrderMoney(order.totalGhs)}
                      </td>
                      <td className="px-4 py-3 font-outfit text-[12.5px] text-midnight-party/55 sm:px-5">
                        {formatOperationsOrderDate(order.updatedAt)}
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 sm:px-5">
                        <Link
                          href={`/operations/orders/review/${order.id}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-midnight-party/10 text-midnight-party transition hover:border-lilac-luster/40 hover:text-lilac-luster lg:h-8 lg:w-8"
                          title="View order"
                        >
                          <Eye size={15} aria-hidden="true" />
                          <span className="sr-only">
                            View {order.reference}
                          </span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-black/5 lg:hidden">
              {paged.items.map((order) => (
                <li key={order.id} className="p-4">
                  <Link
                    href={`/operations/orders/review/${order.id}`}
                    className="block"
                  >
                    <p className="font-outfit text-[14px] font-semibold text-midnight-party">
                      {order.reference}
                    </p>
                    <p className="mt-0.5 font-outfit text-[11.5px] text-midnight-party/45">
                      {order.customer.name}
                    </p>
                    <p className="mt-2 font-outfit text-[12.5px] text-midnight-party/70">
                      {formatOperationsOrderMoney(order.totalGhs)} ·{" "}
                      {formatOperationsOrderDate(order.updatedAt)}
                    </p>
                    <div className="mt-2">
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </Link>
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
