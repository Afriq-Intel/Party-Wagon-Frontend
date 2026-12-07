import { Check } from "lucide-react";
import { DashboardCard } from "./DashboardCard";
import { MOCK_DELIVERY_STEPS, type MockDelivery } from "./mock-data";

type DeliveryProgressCardProps = {
  delivery: MockDelivery;
};

export function DeliveryProgressCard({ delivery }: DeliveryProgressCardProps) {
  const lastIndex = MOCK_DELIVERY_STEPS.length - 1;
  const progressPercent = (delivery.currentStepIndex / lastIndex) * 100;

  return (
    <DashboardCard
      title="A little joy is on its way"
      action={{ label: "Track order", href: `/account/orders/track`, variant: "button" }}
    >
      <p className="-mt-2 mb-6 font-outfit text-sm text-midnight-party/65">
        {delivery.orderReference} · {delivery.eta}
      </p>

      <ol className="relative grid grid-cols-4 gap-1 sm:gap-2" aria-label="Delivery progress">
        <div
          className="absolute left-3 right-3 top-3 h-0.5 rounded-full bg-midnight-party/15 sm:left-4 sm:right-4"
          aria-hidden="true"
        />
        <div
          className="absolute left-3 top-3 h-0.5 rounded-full bg-midnight-party sm:left-4"
          style={{ width: `calc((100% - 1.5rem) * ${progressPercent / 100})` }}
          aria-hidden="true"
        />
        {MOCK_DELIVERY_STEPS.map((step, index) => {
          const isDone = index <= delivery.currentStepIndex;
          const isCurrent = index === delivery.currentStepIndex;
          return (
            <li
              key={step}
              className={`relative flex min-w-0 flex-col items-start gap-2 ${
                index === lastIndex ? "items-end text-right" : ""
              }`}
              aria-current={isCurrent ? "step" : undefined}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  isDone ? "bg-midnight-party text-white" : "bg-offwhite text-midnight-party/40"
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              </span>
              <span
                className={`max-w-full break-words font-outfit text-[10px] leading-tight sm:text-sm ${
                  isCurrent ? "font-semibold text-midnight-party" : "text-midnight-party/65"
                }`}
              >
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </DashboardCard>
  );
}
