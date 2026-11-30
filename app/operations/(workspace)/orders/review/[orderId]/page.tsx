import { Suspense } from "react";
import { OrderDetailPage } from "@/components/operations/orders/OrderDetailPage";

type OrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

function OrderDetailFallback() {
  return (
    <main className="mx-auto flex w-full min-w-0 max-w-[1100px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
      <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-black/5 bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-midnight-party/15 border-t-midnight-party" />
      </div>
    </main>
  );
}

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderDetailPage orderId={orderId} />;
}

export default function OperationsOrderDetailRoute({
  params,
}: OrderDetailPageProps) {
  return (
    <Suspense fallback={<OrderDetailFallback />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
