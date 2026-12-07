"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  Package,
  PartyPopper,
  User,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { getLoginPathForRole } from "@/lib/auth/post-login";
import type { AuthUser } from "@/lib/auth/types";

type ProfileMenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const PROFILE_MENU_ITEMS: readonly ProfileMenuItem[] = [
  { label: "My Profile", href: "/account/profile", icon: User },
  { label: "My Orders", href: "/account/orders", icon: Package },
  { label: "My Party Plans", href: "/account/plans", icon: PartyPopper },
];

/**
 * Preferred name first, then full name — never the raw email in the
 * header. The email local part is a last resort for accounts that have not
 * completed a profile.
 */
export function getCustomerDisplayName(user: AuthUser | null): string {
  const profile = user?.profile;
  const preferred = profile?.preferred_name?.trim();
  if (preferred) return preferred;

  const fullName = [profile?.first_name, profile?.last_name]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  if (fullName) return fullName;

  const localPart = user?.email?.split("@")[0]?.trim();
  if (localPart) {
    return localPart
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ");
  }

  return "Party Wagon customer";
}

export function getCustomerInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => /^[a-z]/i.test(part))
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function CustomerProfileMenu() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const displayName = getCustomerDisplayName(user);
  const initials = getCustomerInitials(displayName);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  async function handleSignOut() {
    setOpen(false);
    const role = await logout();
    router.replace(getLoginPathForRole(role));
  }

  return (
    <div
      ref={containerRef}
      className="relative flex min-w-0 items-center border-l border-midnight-party/10 pl-3 sm:pl-5"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-w-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-1.5 transition hover:bg-offwhite/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster sm:gap-3 sm:pr-2.5"
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-offwhite font-oswald text-sm font-bold uppercase text-midnight-party ring-1 ring-midnight-party/10"
        >
          {initials || "PW"}
        </span>
        <span className="hidden min-w-0 text-left sm:block">
          <span className="block max-w-[12rem] truncate font-outfit text-sm font-semibold leading-tight text-midnight-party">
            {displayName}
          </span>
          <span className="block font-outfit text-xs leading-tight text-midnight-party/55">
            My account
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-midnight-party/50 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
        <span className="sr-only">Open account menu</span>
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute right-0 top-full z-40 mt-2 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-black/8 bg-white shadow-[0_16px_40px_rgba(51,16,56,0.14)]"
        >
          <div className="flex items-center gap-3 border-b border-black/5 bg-[#fbf8fa] px-4 py-3.5">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-offwhite font-oswald text-sm font-bold uppercase text-midnight-party ring-1 ring-midnight-party/10"
            >
              {initials || "PW"}
            </span>
            <div className="min-w-0">
              <p className="truncate font-outfit text-sm font-semibold text-midnight-party">
                {displayName}
              </p>
              {user?.email ? (
                <p className="truncate font-outfit text-[11px] text-midnight-party/50">
                  {user.email}
                </p>
              ) : null}
            </div>
          </div>

          <ul className="py-1">
            {PROFILE_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href} role="none">
                  <Link
                    href={item.href}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 font-outfit text-[13px] font-medium text-midnight-party transition hover:bg-offwhite/50 hover:text-radiant-rose focus-visible:bg-offwhite/50 focus-visible:outline-none"
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-black/5 py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                void handleSignOut();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left font-outfit text-[13px] font-medium text-radiant-rose transition hover:bg-radiant-rose/8 focus-visible:bg-radiant-rose/8 focus-visible:outline-none"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
