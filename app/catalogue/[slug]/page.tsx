import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PartyWagonLogo } from "@/components/brand/PartyWagonLogo";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ProductDetail } from "@/components/catalogue/ProductDetail";
import {
  getCatalogue,
  getCatalogueProductBySlug,
} from "@/lib/catalogue/get-catalogue";
import { DEMO_CATALOGUE_NOTICE } from "@/lib/data/catalogue-demo";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const catalogue = await getCatalogue();
  return catalogue.products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogueProductBySlug(slug);
  if (!product) {
    return { title: "Product not found | Party Wagon" };
  }
  return {
    title: `${product.name} | Party Wagon`,
    description: product.description,
  };
}

function ProductPageFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
    >
      <span className="sr-only">Loading your party essential…</span>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12" aria-hidden="true">
        <div className="flex aspect-square items-center justify-center rounded-3xl bg-lilac-luster/20 motion-safe:animate-pulse">
          <PartyWagonLogo tone="dark" className="h-16 opacity-25" />
        </div>
        <div className="flex flex-col gap-4 motion-safe:animate-pulse">
          <div className="h-4 w-28 rounded-full bg-midnight-party/10" />
          <div className="h-10 w-3/4 rounded-xl bg-midnight-party/15" />
          <div className="h-6 w-32 rounded-lg bg-radiant-rose/20" />
          <div className="mt-2 h-4 w-full rounded-full bg-midnight-party/10" />
          <div className="h-4 w-11/12 rounded-full bg-midnight-party/10" />
          <div className="h-4 w-2/3 rounded-full bg-midnight-party/10" />
          <div className="mt-6 h-12 w-full max-w-xs rounded-full bg-midnight-party/20" />
        </div>
      </div>
    </div>
  );
}

/** Awaits `params`, so it must render inside a Suspense boundary. */
async function ProductPageContent({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getCatalogueProductBySlug(slug);
  if (!product) notFound();

  const catalogue = await getCatalogue();

  return (
    <>
      <ProductDetail product={product} />
      {catalogue.source === "demo" ? (
        <p className="mx-auto max-w-7xl px-4 pb-10 font-outfit text-xs text-midnight-party/50 sm:px-6 lg:px-8">
          {DEMO_CATALOGUE_NOTICE}
        </p>
      ) : null}
    </>
  );
}

export default function CatalogueProductPage({ params }: ProductPageProps) {
  return (
    <>
      <div className="sticky top-0 z-50">
        <AnnouncementBar />
        <Header />
      </div>
      <main className="flex-1 bg-white">
        <Suspense fallback={<ProductPageFallback />}>
          <ProductPageContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
