import Image from "next/image";
import Link from "next/link";

type DashboardWelcomeBannerProps = {
  firstName: string;
};

export function DashboardWelcomeBanner({ firstName }: DashboardWelcomeBannerProps) {
  return (
    <section className="grid overflow-hidden rounded-3xl bg-midnight-party text-white md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="flex flex-col justify-center gap-5 p-6 sm:p-10">
        <p className="font-outfit text-[11px] font-semibold uppercase tracking-[0.2em] text-offwhite">
          What&apos;s the vibe {firstName}?
        </p>
        <h1 className="font-oswald text-3xl font-bold uppercase leading-tight tracking-wide sm:text-4xl lg:text-5xl">
          Hey, {firstName}! Ready for your next celebration?
        </h1>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/planner"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-outfit text-sm font-semibold uppercase tracking-wide text-midnight-party transition hover:bg-lemon-twist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lemon-twist"
          >
            Plan a party <span aria-hidden="true">↗</span>
          </Link>
          <p className="font-outfit text-xs font-medium uppercase tracking-wide text-offwhite">Where the party dey we dey</p>
        </div>
      </div>

      <div className="relative min-h-56 md:min-h-full">
        <Image
          src="/assets/about/nightclub-joy.jpg"
          alt="Friends dancing and celebrating at a party"
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
