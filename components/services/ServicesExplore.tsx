import { Reveal } from "@/components/ui/Reveal";
import { ServiceCard } from "@/components/services/ServiceCard";
import { CORE_SERVICES } from "@/lib/data/services";

export function ServicesExplore() {
  return (
    <section
      id="explore-services"
      className="relative scroll-mt-28 overflow-hidden bg-white"
      aria-labelledby="explore-services-heading"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <p className="mb-3 font-outfit text-xs font-semibold uppercase tracking-[0.18em] text-lilac-luster">
            Explore our services
          </p>
          <h2
            id="explore-services-heading"
            className="max-w-3xl font-oswald text-[clamp(2.4rem,5.5vw,4.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.02em] text-midnight-party"
          >
            The people who
            <span className="block text-radiant-rose">make the night</span>
          </h2>
          <p className="mt-5 max-w-2xl font-outfit text-base leading-relaxed text-midnight-party/75 sm:text-lg">
            Beyond the drinks shelf, connect with the services that turn a
            gathering into a proper celebration.
          </p>
        </Reveal>

        <div className="mt-12 space-y-8 lg:mt-16 lg:space-y-12">
          {CORE_SERVICES.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              reverse={index % 2 === 1}
              delayMs={index * 60}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
