"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Heart, Plus } from "lucide-react";
import { CustomerDashboardShell } from "@/components/account/dashboard/CustomerDashboardShell";
import { DashboardCard } from "@/components/account/dashboard/DashboardCard";
import {
  MOCK_PARTY_PLANS,
  MOCK_PLAN_FILTERS,
  type MockPartyPlanDetail,
  type MockPlanFilter,
  type MockPlanStatus,
} from "./mock-party-plans-data";

const PLANS_PATH = "/account/plans";

const STATUS_LABEL: Record<MockPlanStatus, string> = {
  in_progress: "In progress",
  draft: "Draft",
};

const currency = (value: number) => `GH₵ ${value.toLocaleString("en-US")}`;

type CustomerPartyPlansPageProps = {
  /** Defaults to MOCK DATA. Pass an empty array to preview the empty state. */
  plans?: readonly MockPartyPlanDetail[];
};

/**
 * Customer My Party Plans screen. Auth is enforced by the route's RequireAuth gate.
 * All plan data is MOCK DATA from ./mock-party-plans-data.
 */
export function CustomerPartyPlansPage({ plans = MOCK_PARTY_PLANS }: CustomerPartyPlansPageProps) {
  const [filter, setFilter] = useState<MockPlanFilter>("all");

  const counts = useMemo(
    () => ({
      all: plans.length,
      upcoming: plans.filter((p) => p.status === "in_progress").length,
      drafts: plans.filter((p) => p.status === "draft").length,
    }),
    [plans],
  );

  const visiblePlans = useMemo(() => {
    if (filter === "upcoming") return plans.filter((p) => p.status === "in_progress");
    if (filter === "drafts") return plans.filter((p) => p.status === "draft");
    return plans;
  }, [filter, plans]);

  const [featured, ...others] = visiblePlans;
  const featuredInProgress = featured && featured.status === "in_progress" ? featured : undefined;

  return (
    <CustomerDashboardShell activeHref={PLANS_PATH} badges={{ [PLANS_PATH]: counts.all }}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-outfit text-xs text-midnight-party/60">My account / My party plans</p>
            <h1 className="mt-2 font-oswald text-3xl font-bold uppercase tracking-wide text-midnight-party sm:text-4xl">
              Big ideas. Brilliant parties.
            </h1>
            <p className="mt-2 font-outfit text-sm text-midnight-party/70">
              A home for your inspiration, your favourites and your next best day.
            </p>
          </div>
          <Link
            href="/planner"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create a party plan
          </Link>
        </div>

        <div role="tablist" aria-label="Filter party plans" className="flex flex-wrap gap-2">
          {MOCK_PLAN_FILTERS.map((option) => {
            const isActive = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(option.value)}
                className={`inline-flex items-center gap-3 rounded-full px-4 py-2 font-outfit text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster ${
                  isActive ? "bg-midnight-party text-white" : "bg-white text-midnight-party hover:bg-offwhite"
                }`}
              >
                {option.label}
                <span className={isActive ? "text-white/80" : "text-midnight-party/60"}>{counts[option.value]}</span>
              </button>
            );
          })}
        </div>

        {visiblePlans.length === 0 ? (
          <EmptyState filter={filter} />
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              {featured ? <FeaturedPlanCard plan={featured} /> : null}
              {featuredInProgress ? (
                <PlanningChecklistCard plan={featuredInProgress} />
              ) : null}
            </div>

            {others.length > 0 ? (
              <section className="flex flex-col gap-4">
                <h2 className="font-oswald text-2xl font-semibold uppercase tracking-wide text-midnight-party">
                  More moments in the making
                </h2>
                <ul className="grid gap-6 sm:grid-cols-2">
                  {others.map((plan) => (
                    <li key={plan.id}>
                      <SmallPlanCard plan={plan} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        )}
      </div>
    </CustomerDashboardShell>
  );
}

function EmptyState({ filter }: { filter: MockPlanFilter }) {
  const message =
    filter === "drafts"
      ? "No drafts yet. Start a plan and it will wait for you here."
      : filter === "upcoming"
        ? "No upcoming parties yet. Plans you are actively organising will show up here."
        : "You have not saved any party plans yet. Start with a theme, a date or a guest list.";

  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-midnight-party/20 bg-white px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-luster/10 text-lilac-luster">
        <Heart className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="font-oswald text-2xl font-semibold uppercase tracking-wide text-midnight-party">
        Nothing planned here yet
      </h2>
      <p className="max-w-md font-outfit text-sm text-midnight-party/70">{message}</p>
      <Link
        href="/planner"
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-midnight-party px-5 py-3 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Create a party plan
      </Link>
    </section>
  );
}

function PlanPalette({ colours }: { colours: readonly string[] }) {
  return (
    <span className="flex items-center gap-1.5" aria-hidden="true">
      {colours.map((colour) => (
        <span key={colour} className="h-3.5 w-3.5 rounded-full border border-black/5" style={{ backgroundColor: colour }} />
      ))}
    </span>
  );
}

function PlanActions({ plan, className = "" }: { plan: MockPartyPlanDetail; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <Link
        href={`/account/plans/${plan.id}`}
        className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        View plan
      </Link>
      <Link
        href={`/account/plans/${plan.id}/edit`}
        className="rounded-lg bg-lilac-luster/10 px-4 py-2.5 font-outfit text-sm font-semibold text-midnight-party transition hover:bg-lilac-luster/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        Edit
      </Link>
      <Link
        href={`/planner?plan=${plan.id}`}
        className="rounded-lg bg-midnight-party px-4 py-2.5 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
      >
        Continue planning →
      </Link>
    </div>
  );
}

function FeaturedPlanCard({ plan }: { plan: MockPartyPlanDetail }) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_12px_32px_rgba(51,16,56,0.06)]">
      <div className="relative aspect-[16/9] w-full bg-offwhite sm:aspect-[2/1]">
        <Image src={plan.image} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        {plan.daysToGo !== null ? (
          <span className="absolute left-4 top-4 rounded-full bg-[#f7c948] px-3 py-1.5 font-outfit text-xs font-semibold uppercase tracking-wide text-midnight-party">
            Up next · {plan.daysToGo} days to go
          </span>
        ) : null}
        <button
          type="button"
          aria-label={`Save ${plan.title} to wishlist`}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-radiant-rose shadow transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
        >
          <Heart className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-oswald text-2xl font-bold uppercase tracking-wide text-midnight-party sm:text-3xl">
              {plan.title}
            </h2>
            <p className="mt-1 font-outfit text-sm text-midnight-party/65">
              {plan.eventDate} · {plan.guests} guests · {plan.location}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-lilac-luster/15 px-3 py-1 font-outfit text-xs font-semibold text-midnight-party">
            {STATUS_LABEL[plan.status]}
          </span>
        </div>

        <p className="font-outfit text-sm text-midnight-party/80">{plan.description}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-midnight-party/10 pt-4">
          <div className="flex items-center gap-3">
            <PlanPalette colours={plan.palette} />
            <span className="font-outfit text-sm text-midnight-party/70">{plan.eventType}</span>
          </div>
          <p className="font-outfit text-sm text-midnight-party/70">
            Budget:{" "}
            <span className="font-semibold text-midnight-party">
              {plan.budgetGhs !== null ? currency(plan.budgetGhs) : "Not set yet"}
            </span>
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-midnight-party/10 pt-4">
          <PlanActions plan={plan} />
          <Link
            href={`/account/plans/${plan.id}#saved`}
            className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose"
          >
            View saved items ({plan.savedItemCount})
          </Link>
        </div>
      </div>
    </article>
  );
}

function PlanningChecklistCard({ plan }: { plan: MockPartyPlanDetail }) {
  const done = plan.checklist.filter((item) => item.done).length;
  const total = plan.checklist.length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <DashboardCard title="A little planning, a lot of joy">
      <p className="-mt-2 mb-4 font-outfit text-sm text-midnight-party/65">{plan.title}</p>

      <div className="mb-2 flex items-center justify-between font-outfit text-sm text-midnight-party">
        <span>Your party is coming together</span>
        <span className="font-semibold">
          {done} of {total}
        </span>
      </div>
      <div
        className="mb-6 h-2 w-full overflow-hidden rounded-full bg-lilac-luster/15"
        role="progressbar"
        aria-label="Planning progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div className="h-full rounded-full bg-midnight-party" style={{ width: `${percent}%` }} />
      </div>

      <ul className="flex flex-col gap-4">
        {plan.checklist.map((item) => (
          <li key={item.label} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                item.done ? "bg-midnight-party text-white" : "bg-radiant-rose/15 text-transparent"
              }`}
            >
              ✓
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-outfit text-sm font-medium text-midnight-party">
                <span className="sr-only">{item.done ? "Done: " : "To do: "}</span>
                {item.label}
              </p>
              <p className="font-outfit text-xs text-midnight-party/60">{item.detail}</p>
            </div>
            {!item.done ? <ArrowUpRight className="h-4 w-4 shrink-0 text-midnight-party" aria-hidden="true" /> : null}
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
}

function SmallPlanCard({ plan }: { plan: MockPartyPlanDetail }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_12px_32px_rgba(51,16,56,0.06)]">
      <div className="relative aspect-[16/9] w-full bg-offwhite">
        <Image src={plan.image} alt="" fill sizes="(min-width: 640px) 45vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-oswald text-xl font-semibold uppercase tracking-wide text-midnight-party">{plan.title}</h3>
          <p className="mt-1 font-outfit text-sm text-midnight-party/65">
            {plan.eventDate} · {plan.guests} guests
          </p>
          <p className="mt-1 font-outfit text-sm text-midnight-party/65">
            Budget: {plan.budgetGhs !== null ? currency(plan.budgetGhs) : "Not set yet"}
          </p>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="rounded-full bg-radiant-rose/10 px-3 py-1 font-outfit text-xs font-semibold text-radiant-rose">
            {STATUS_LABEL[plan.status]}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/account/plans/${plan.id}`}
              className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              View
            </Link>
            <Link
              href={`/account/plans/${plan.id}/edit`}
              className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              Edit
            </Link>
            <Link
              href={`/planner?plan=${plan.id}`}
              className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              Open plan →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
