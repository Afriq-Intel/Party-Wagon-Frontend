import Link from "next/link";
import type { ReactNode } from "react";

type DashboardCardAction = {
  label: string;
  href: string;
  /** "link" renders a text link; "button" renders a filled call-to-action. */
  variant?: "link" | "button";
};

type DashboardCardProps = {
  title: string;
  action?: DashboardCardAction;
  className?: string;
  children: ReactNode;
};

/** Shared white card with an Oswald section heading and optional action. */
export function DashboardCard({ title, action, className = "", children }: DashboardCardProps) {
  const isButton = action?.variant === "button";

  return (
    <section
      className={`rounded-2xl border border-black/10 bg-white p-5 shadow-[0_12px_32px_rgba(51,16,56,0.06)] sm:p-6 ${className}`}
    >
      <header className="mb-4 flex items-start justify-between gap-4">
        <h2 className="font-oswald text-xl font-semibold uppercase tracking-wide text-midnight-party sm:text-2xl">
          {title}
        </h2>
        {action ? (
          <Link
            href={action.href}
            className={
              isButton
                ? "shrink-0 rounded-lg bg-midnight-party px-4 py-2.5 font-outfit text-sm font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
                : "shrink-0 font-outfit text-sm font-semibold text-midnight-party hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            }
          >
            {action.label} →
          </Link>
        ) : null}
      </header>
      {children}
    </section>
  );
}
