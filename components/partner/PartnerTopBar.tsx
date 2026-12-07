"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bell, LogOut, Menu, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { getLoginPathForRole } from "@/lib/auth/post-login";
import {
  findPartnerAccountByEmail,
  getPartnerCapability,
} from "@/lib/auth/partner-mock-store";
import {
  MOCK_PARTNER_AVATAR,
  PARTNER_DASHBOARD_NOTIFICATIONS,
  getPartnerDashboardCopy,
} from "@/lib/data/partner-dashboard";
import { isPartnerWorkspaceCapability } from "@/lib/partner/nav";

type PartnerTopBarProps = {
  onMenuClick: () => void;
};

export function PartnerTopBar({ onMenuClick }: PartnerTopBarProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const notificationsId = useId();
  const profileId = useId();
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const partner = user ? findPartnerAccountByEmail(user.email) : undefined;
  const capability = partner
    ? getPartnerCapability(partner.partnerId)
    : null;
  const dashboardCopy = isPartnerWorkspaceCapability(capability)
    ? getPartnerDashboardCopy(capability)
    : null;

  const displayName =
    partner?.contactName ||
    user?.profile?.preferred_name ||
    [user?.profile?.first_name, user?.profile?.last_name]
      .filter(Boolean)
      .join(" ") ||
    user?.email ||
    "Partner";

  const businessLabel = partner?.businessName || "Partner account";

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function handleLogout() {
    setProfileOpen(false);
    const role = await logout();
    router.replace(getLoginPathForRole(role));
  }

  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-[#fbf8fa]/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 w-full items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-midnight-party/10 bg-white text-midnight-party transition hover:border-radiant-rose/40 hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>

        <div className="mx-auto hidden min-w-0 flex-1 justify-center px-1 sm:flex sm:px-4">
          <label className="relative w-full max-w-[420px]">
            <span className="sr-only">Search workspace</span>
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-midnight-party/40"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={
                dashboardCopy?.searchPlaceholder ?? "Search anything..."
              }
              className="w-full rounded-full border border-midnight-party/10 bg-white py-2.5 pl-10 pr-4 font-outfit text-[13px] text-midnight-party placeholder:text-midnight-party/40 transition focus:border-lilac-luster/50 focus:outline-none focus:ring-2 focus:ring-lilac-luster/20"
            />
          </label>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-3">
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={notificationsOpen}
            aria-controls={notificationsId}
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-midnight-party/10 bg-white text-midnight-party transition hover:border-radiant-rose/40 hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            aria-label="Notifications"
          >
            <Bell size={17} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-radiant-rose ring-2 ring-white" />
          </button>

          {notificationsOpen ? (
            <div
              id={notificationsId}
              role="menu"
              className="absolute right-0 z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-black/8 bg-white shadow-[0_16px_40px_rgba(51,16,56,0.12)]"
            >
              <div className="border-b border-black/5 px-4 py-3">
                <p className="font-outfit text-sm font-semibold text-midnight-party">
                  Notifications
                </p>
              </div>
              <ul className="max-h-72 overflow-y-auto py-1">
                {PARTNER_DASHBOARD_NOTIFICATIONS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full flex-col gap-0.5 px-4 py-3 text-left transition hover:bg-offwhite/50"
                      onClick={() => setNotificationsOpen(false)}
                    >
                      <span className="font-outfit text-[13px] font-medium text-midnight-party">
                        {item.title}
                      </span>
                      <span className="font-outfit text-[11px] text-midnight-party/45">
                        {item.timeAgo}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            aria-controls={profileId}
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            className="flex min-h-10 items-center gap-2 rounded-full border border-midnight-party/10 bg-white py-1 pl-1 pr-2.5 transition hover:border-radiant-rose/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster sm:pr-3"
          >
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-midnight-party">
              <Image
                src={MOCK_PARTNER_AVATAR}
                alt=""
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </span>
            <span className="hidden max-w-[10rem] min-w-0 text-left sm:block">
              <span className="block truncate font-outfit text-[13px] font-semibold leading-tight text-midnight-party">
                {displayName}
              </span>
              <span className="block truncate font-outfit text-[11px] leading-tight text-midnight-party/50">
                {businessLabel}
              </span>
            </span>
          </button>

          {profileOpen ? (
            <div
              id={profileId}
              role="menu"
              className="absolute right-0 z-40 mt-2 w-[min(14rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-black/8 bg-white shadow-[0_16px_40px_rgba(51,16,56,0.12)]"
            >
              <div className="flex items-center gap-3 border-b border-black/5 px-4 py-3">
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-midnight-party">
                  <Image
                    src={MOCK_PARTNER_AVATAR}
                    alt=""
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                  />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-outfit text-sm font-semibold text-midnight-party">
                    {displayName}
                  </p>
                  <p className="truncate font-outfit text-[11px] text-midnight-party/50">
                    {user?.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  void handleLogout();
                }}
                className="flex w-full items-center gap-2 px-4 py-3 text-left font-outfit text-[13px] font-medium text-midnight-party transition hover:bg-radiant-rose/8 hover:text-radiant-rose"
              >
                <LogOut size={15} aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : null}
        </div>
        </div>
      </div>

      <div className="mt-3 sm:hidden">
        <label className="relative block w-full">
          <span className="sr-only">Search workspace</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-midnight-party/40"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={
              dashboardCopy?.searchPlaceholder ?? "Search anything..."
            }
            className="w-full rounded-full border border-midnight-party/10 bg-white py-2.5 pl-10 pr-4 font-outfit text-[13px] text-midnight-party placeholder:text-midnight-party/40 transition focus:border-lilac-luster/50 focus:outline-none focus:ring-2 focus:ring-lilac-luster/20"
          />
        </label>
      </div>
    </header>
  );
}
