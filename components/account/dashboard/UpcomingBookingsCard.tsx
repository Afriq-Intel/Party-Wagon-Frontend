import { DashboardCard } from "./DashboardCard";
import type { MockBooking } from "./mock-data";

type UpcomingBookingsCardProps = {
  bookings: readonly MockBooking[];
};

export function UpcomingBookingsCard({ bookings }: UpcomingBookingsCardProps) {
  return (
    <DashboardCard title="Upcoming orders" action={{ label: "View bookings", href: "/account/bookings" }}>
      {bookings.length === 0 ? (
        <p className="py-6 text-center font-outfit text-sm text-midnight-party/65">
          No bookings yet. Book a service for your next party.
        </p>
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => (
            <li key={`${booking.title}-${booking.day}`} className="flex items-center gap-4">
              <div className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-radiant-rose/10 py-3">
                <span className="font-outfit text-xs font-semibold uppercase text-radiant-rose">
                  {booking.month}
                </span>
                <span className="font-oswald text-2xl font-bold text-midnight-party">{booking.day}</span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-outfit text-base font-semibold text-midnight-party">{booking.title}</p>
                <p className="truncate font-outfit text-sm text-midnight-party/65">{booking.detail}</p>
                <p className="font-outfit text-sm text-midnight-party/65">{booking.location}</p>
              </div>

              <span
                className={`shrink-0 rounded-full px-3 py-1 font-outfit text-xs font-semibold ${
                  booking.status === "confirmed"
                    ? "bg-blue-lagoon/20 text-midnight-party"
                    : "bg-offwhite text-midnight-party"
                }`}
              >
                {booking.status === "confirmed" ? "Confirmed" : "Pending"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
