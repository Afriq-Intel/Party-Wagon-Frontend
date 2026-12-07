import type { LucideIcon } from "lucide-react";
import {
  Amphora,
  Beer,
  BottleWine,
  Citrus,
  CupSoda,
  Droplets,
  Flame,
  FlaskConical,
  GlassWater,
  Grape,
  Hop,
  IceCreamCone,
  Martini,
  Sprout,
  Wheat,
  Wine,
} from "lucide-react";
import type { ProductCategorySlug } from "@/lib/categories/product-categories";
import type { ServiceCategorySlug } from "@/lib/categories/service-categories";

const CATEGORY_ICONS: Record<
  ProductCategorySlug | ServiceCategorySlug,
  LucideIcon
> = {
  "beers-cidars": Beer,
  "soft-drinks": CupSoda,
  malts: Wheat,
  water: Droplets,
  juices: Citrus,
  sodas: GlassWater,
  "ice-creams": IceCreamCone,
  whisky: Amphora,
  "wine-sparkling-wine": Wine,
  "vodka-gin": BottleWine,
  "cognac-brandy-rum": Grape,
  "bitters-liquers": FlaskConical,
  tequila: Sprout,
  bubra: Hop,
  "cocktail-bar": Martini,
  khebabs: Flame,
};

type CategoryIconProps = {
  slug: string;
  className?: string;
};

/** Cohesive Lucide set for shop categories — Lilac Luster, bolder stroke. */
export function CategoryIcon({ slug, className = "" }: CategoryIconProps) {
  const Icon =
    CATEGORY_ICONS[slug as ProductCategorySlug | ServiceCategorySlug] ?? Wine;

  return (
    <Icon
      absoluteStrokeWidth
      strokeWidth={2.35}
      className={`h-[1.85rem] w-[1.85rem] text-lilac-luster sm:h-8 sm:w-8 ${className}`}
      aria-hidden="true"
    />
  );
}
