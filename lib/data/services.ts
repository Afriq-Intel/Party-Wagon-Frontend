/**
 * Party Services page content.
 * Static marketing data until the backend services / partner APIs are available.
 * Schema reference exists (services, partner_services) but no customer-facing
 * service listing or booking endpoints are implemented yet.
 */
import type {
  PartyService,
  ServiceCategorySlug,
  ServiceReason,
} from "@/types/services";
import {
  isServiceCategorySlug,
  SERVICE_CATEGORIES,
} from "@/lib/categories/service-categories";

export const SERVICES_MARQUEE = [
  "Where the party dey, we dey",
  "Draught, cocktails, khebabs: sorted",
  "Your party. Your vibe. Our plug.",
  "Ready, Set, Enjoy!",
] as const;

export const SERVICE_IMAGES = {
  hero: "/assets/services/hero-party.jpg",
  why: "/assets/services/why-choose.jpg",
  cta: "/assets/services/cta-banner.jpg",
} as const;

/** Category listing pages for onboarded core services. */
export function getServiceCategoryHref(slug: ServiceCategorySlug | string): string {
  return `/services/${slug}`;
}

/** Enquiry destination until booking APIs exist. Reuses the Party Planner route. */
export function getServiceEnquiryHref(slug: string): string {
  return `/planner?service=${encodeURIComponent(slug)}&intent=enquiry`;
}

/** Explore / register CTA target for a services overview card. */
export function getServiceExploreHref(service: PartyService): string {
  if (
    service.availability === "available" &&
    isServiceCategorySlug(service.slug)
  ) {
    return getServiceCategoryHref(service.slug);
  }
  return getServiceEnquiryHref(service.slug);
}

const CORE_SERVICE_IMAGES: Record<
  ServiceCategorySlug,
  Pick<PartyService, "image" | "imageAlt">
> = {
  bubra: {
    image: "/assets/services/mobile-bar-services.jpg",
    imageAlt:
      "Stylish outdoor mobile bar setup with bartender preparing drinks",
  },
  "cocktail-bar": {
    image: "/assets/services/mixologist-services.jpg",
    imageAlt:
      "Skilled mixologist flaming a citrus garnish on a cocktail at a stylish bar",
  },
  khebabs: {
    image: "/assets/services/catering-services.jpg",
    imageAlt:
      "Beautifully arranged party platters, appetisers and event buffet spread",
  },
};

export const CORE_SERVICES: PartyService[] = SERVICE_CATEGORIES.map(
  (category) => ({
    id: category.slug,
    slug: category.slug,
    name: category.name,
    description: category.description,
    ...CORE_SERVICE_IMAGES[category.slug],
    availability: "available",
    backendCode: category.code,
  }),
);


export const SERVICE_REASONS: ServiceReason[] = [
  {
    id: "one-stop",
    title: "One plug. Whole party.",
    copy: "Drinks, food, and the people who make the night move, all in one place. No endless chasing around.",
  },
  {
    id: "less-stress",
    title: "Less wahala. More vibes.",
    copy: "Organising a gathering should feel exciting, not exhausting. We help take the stress off your plate.",
  },
  {
    id: "personalised",
    title: "Your vibe, your way.",
    copy: "Tell us what you're celebrating and how you want it to feel. We shape the service mix around you.",
  },
  {
    id: "dependable",
    title: "From plan to party.",
    copy: "Where the party dey, we dey. Count on a dependable experience from the first chat to the last toast.",
  },
];
