import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ServiceCategoryPageView } from "@/components/services/ServiceCategoryPage";
import {
  getServiceCategory,
  getServiceCategorySlugs,
  isServiceCategorySlug,
} from "@/lib/services/get-service-category";

type ServiceCategoryRouteProps = {
  params: Promise<{ category: string }>;
};

export async function generateStaticParams() {
  const slugs = await getServiceCategorySlugs();
  return slugs.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: ServiceCategoryRouteProps): Promise<Metadata> {
  const { category: slug } = await params;
  if (!isServiceCategorySlug(slug)) {
    return { title: "Service not found | Party Wagon" };
  }

  const data = await getServiceCategory(slug);
  if (!data) {
    return { title: "Service not found | Party Wagon" };
  }

  return {
    title: `${data.category.name} | Party Wagon`,
    description: data.category.intro,
  };
}

function ServiceCategoryFallback() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading service providers…</span>
      <div
        className="bg-midnight-party px-[4.5%] py-24 sm:py-32 lg:px-[5%]"
        aria-hidden="true"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 motion-safe:animate-pulse">
          <div className="h-12 w-4/5 rounded-xl bg-white/15" />
          <div className="h-4 w-full rounded-full bg-white/10" />
          <div className="h-4 w-2/3 rounded-full bg-white/10" />
          <div className="mt-4 h-12 w-48 rounded-full bg-lemon-twist/40" />
        </div>
      </div>
    </div>
  );
}

/** Awaits `params`, so it must render inside a Suspense boundary. */
async function ServiceCategoryContent({ params }: ServiceCategoryRouteProps) {
  const { category: slug } = await params;
  if (!isServiceCategorySlug(slug)) redirect("/services");

  const data = await getServiceCategory(slug);
  if (!data) redirect("/services");

  return <ServiceCategoryPageView data={data} />;
}

export default function ServiceCategoryRoute({
  params,
}: ServiceCategoryRouteProps) {
  return (
    <>
      <div className="sticky top-0 z-50">
        <AnnouncementBar />
        <Header />
      </div>
      <main className="flex-1">
        <Suspense fallback={<ServiceCategoryFallback />}>
          <ServiceCategoryContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}