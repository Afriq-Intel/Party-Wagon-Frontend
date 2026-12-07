import { Suspense } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CustomerWishlistPage } from "@/components/account/wishlist/CustomerWishlistPage";
import { WishlistCatalogueFallback } from "@/components/account/wishlist/WishlistCatalogueFallback";
import { MOCK_WISHLIST_SEED_PRODUCT_IDS } from "@/components/account/wishlist/mock-wishlist-data";
import { getCatalogue } from "@/lib/catalogue/get-catalogue";
import type { CatalogueProduct } from "@/types/catalogue";

/** Same demo catalogue access layer the /catalogue route uses. */
async function loadWishlistProducts(): Promise<CatalogueProduct[]> {
  const catalogue = await getCatalogue();
  const catalogueProductIds = new Set(
    catalogue.products.map((product) => product.id),
  );
  const missingSeedProductIds = MOCK_WISHLIST_SEED_PRODUCT_IDS.filter(
    (productId) => !catalogueProductIds.has(productId),
  );

  if (missingSeedProductIds.length > 0) {
    throw new Error(
      `Wishlist seed products are missing from the catalogue: ${missingSeedProductIds.join(", ")}`,
    );
  }

  return catalogue.products;
}

async function CustomerWishlistRouteContent() {
  const products = await loadWishlistProducts();

  return (
    <RequireAuth allowedRoles={["customer"]}>
      <CustomerWishlistPage products={products} />
    </RequireAuth>
  );
}

export default function CustomerWishlistRoutePage() {
  return (
    <Suspense fallback={<WishlistCatalogueFallback />}>
      <CustomerWishlistRouteContent />
    </Suspense>
  );
}
