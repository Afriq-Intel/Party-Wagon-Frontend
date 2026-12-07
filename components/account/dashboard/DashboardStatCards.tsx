import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type DashboardStat = {
  label: string;
  value: number;
  caption?: string;
  href: string;
};

type DashboardStatCardsProps = {
  stats: readonly DashboardStat[];
};

export function DashboardStatCards({ stats }: DashboardStatCardsProps) {
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <li key={stat.label}>
          <Link
            href={stat.href}
            className="group flex h-full flex-col justify-between gap-3 rounded-2xl border border-black/10 bg-white p-5 shadow-[0_8px_24px_rgba(51,16,56,0.05)] transition hover:border-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-outfit text-sm font-medium text-midnight-party/70">{stat.label}</p>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-midnight-party transition group-hover:translate-x-0.5 group-hover:text-radiant-rose"
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="font-oswald text-4xl font-bold leading-none text-midnight-party">
                {String(stat.value).padStart(2, "0")}
              </p>
              {stat.caption ? (
                <p className="mt-2 font-outfit text-xs text-midnight-party/60">{stat.caption}</p>
              ) : null}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
