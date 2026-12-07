import Image from "next/image";
import Link from "next/link";
import { DashboardCard } from "./DashboardCard";
import type { MockProduct } from "./mock-data";

type PickedProductsCardProps = {
  products: readonly MockProduct[];
};

export function PickedProductsCard({ products }: PickedProductsCardProps) {
  return (
    <DashboardCard title="Picked for your next party">
      {products.length === 0 ? (
        <p className="py-6 text-center font-outfit text-sm text-midnight-party/65">
          Recommendations will appear here soon.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4">
          {products.map((product) => (
            <li key={product.id}>
              <Link
                href="/catalogue"
                className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-offwhite/50">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(min-width: 1024px) 160px, 45vw"
                    className="object-cover transition group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2 font-outfit text-sm font-semibold text-midnight-party">{product.name}</p>
                <p className="font-outfit text-sm text-midnight-party/75">GH₵ {product.priceGhs.toFixed(2)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
