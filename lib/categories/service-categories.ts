/**
 * Client-approved SERVICE categories — the single source for customer Party
 * Services pages, partner service listings and the partner application.
 * Product categories live separately in `product-categories.ts`.
 *
 * `code` is the intended backend `service_categories.code` value.
 * Names are spelled exactly as approved by the client.
 */
export type ServiceCategoryDefinition = {
  id: string;
  code: string;
  slug: string;
  name: string;
  /** Plural label for provider listings, e.g. "Cocktail Bars". */
  shortName: string;
  description: string;
};

export const SERVICE_CATEGORIES = [
  {
    id: "svc-cat-bubra",
    code: "bubra",
    slug: "bubra",
    name: "Bubra (Draught Beer)",
    shortName: "Bubra",
    description:
      "Draught beer on tap at your event: kegs, pumps and pourers who keep the cups full and the vibe flowing.",
  },
  {
    id: "svc-cat-cocktail-bar",
    code: "cocktail_bar",
    slug: "cocktail-bar",
    name: "Cocktail Bar",
    shortName: "Cocktail Bars",
    description:
      "Staffed cocktail bars with signature mixes and colourful pours. Sharp vibes, zero stress behind the bar.",
  },
  {
    id: "svc-cat-khebabs",
    code: "khebabs",
    slug: "khebabs",
    name: "Khebabs",
    shortName: "Khebabs",
    description:
      "Hot, freshly grilled khebabs served on site. Guests chop; you enjoy the moment.",
  },
] as const satisfies readonly ServiceCategoryDefinition[];

export type ServiceCategorySlug = (typeof SERVICE_CATEGORIES)[number]["slug"];
export type ServiceCategoryName = (typeof SERVICE_CATEGORIES)[number]["name"];

export const SERVICE_CATEGORY_SLUGS: ServiceCategorySlug[] =
  SERVICE_CATEGORIES.map((category) => category.slug);

export const SERVICE_CATEGORY_NAMES: ServiceCategoryName[] =
  SERVICE_CATEGORIES.map((category) => category.name);

export function isServiceCategorySlug(
  value: string,
): value is ServiceCategorySlug {
  return (SERVICE_CATEGORY_SLUGS as string[]).includes(value);
}

export function isServiceCategoryName(
  value: string,
): value is ServiceCategoryName {
  return (SERVICE_CATEGORY_NAMES as string[]).includes(value);
}

export function getServiceCategoryBySlug(
  slug: string,
): ServiceCategoryDefinition | undefined {
  return SERVICE_CATEGORIES.find((category) => category.slug === slug);
}

/** Display label for a service whose category may not be assigned yet. */
export function serviceCategoryLabel(name: string): string {
  return name || "Unassigned";
}
