import Image from "next/image";
import Link from "next/link";
import { DashboardCard } from "./DashboardCard";
import type { MockPartyPlan } from "./mock-data";

type SavedPartyPlansCardProps = {
  plans: readonly MockPartyPlan[];
};

export function SavedPartyPlansCard({ plans }: SavedPartyPlansCardProps) {
  return (
    <DashboardCard title="Saved party plans" action={{ label: "View all", href: "/account/plans" }}>
      {plans.length === 0 ? (
        <p className="py-6 text-center font-outfit text-sm text-midnight-party/65">
          No saved plans yet. Start one in the Party Planner.
        </p>
      ) : (
        <ul className="space-y-4">
          {plans.map((plan) => (
            <li key={plan.id} className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                <Image src={plan.image} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="font-outfit text-base font-semibold text-midnight-party">{plan.title}</p>
                <p className="font-outfit text-sm text-midnight-party/65">
                  {plan.date} · {plan.guests} guests
                </p>
                <Link
                  href={`/account/plans/${plan.id}`}
                  className="font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
                >
                  Continue planning →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
