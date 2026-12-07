"use client";

import { BadgeCheck, Info, Lock, PencilLine } from "lucide-react";
import {
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { CustomerDashboardShell } from "@/components/account/dashboard/CustomerDashboardShell";
import {
  getCustomerDisplayName,
  getCustomerInitials,
} from "@/components/account/dashboard/CustomerProfileMenu";
import {
  checkoutInputClass,
  checkoutLabelClass,
  CheckoutField,
} from "@/components/checkout/CheckoutField";
import {
  getMockCustomerProfileSnapshot,
  parseMockCustomerProfile,
  subscribeToMockCustomerProfileChanges,
  writeMockCustomerProfile,
  type MockCustomerProfile,
} from "@/lib/account/customer-profile-mock";
import { useAuth } from "@/lib/auth/auth-context";

const PROFILE_PATH = "/account/profile";

/** Mirrors the phone rule in lib/checkout/address.ts. */
const PHONE_PATTERN = /^[+]?[\d\s()-]{8,20}$/;

type ProfileFieldErrors = Partial<Record<keyof MockCustomerProfile, string>>;

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  ops_staff: "Operations staff",
  vendor: "Vendor / partner",
  driver: "Driver",
  store_staff: "Store staff",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  pending_first_login: "First login pending",
  suspended: "Suspended",
  deactivated: "Deactivated",
};

function labelFor(map: Record<string, string>, value: string | null | undefined) {
  if (!value) return "Not available";
  return map[value] ?? value.replace(/_/g, " ");
}

function ProfileField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className={checkoutLabelClass}>{label}</dt>
      <dd
        className={
          mono
            ? "mt-0.5 break-all font-mono text-[12px] text-midnight-party/75"
            : "mt-0.5 break-words font-outfit text-[14px] text-midnight-party"
        }
      >
        {value}
      </dd>
    </div>
  );
}

/**
 * Customer My Profile screen. Auth is enforced by the route's RequireAuth gate.
 *
 * Name and phone edits are demo-only: they persist in localStorage (keyed by
 * user id) and are layered over the authenticated backend user. Email, role,
 * status and customer ID always come from the backend session and stay
 * read-only. No API endpoint or auth logic is involved.
 */
export function CustomerProfilePage() {
  const { user } = useAuth();
  const firstNameId = useId();
  const lastNameId = useId();
  const preferredNameId = useId();
  const phoneId = useId();

  const userId = user?.id ?? null;

  const snapshot = useSyncExternalStore(
    subscribeToMockCustomerProfileChanges,
    () => getMockCustomerProfileSnapshot(userId),
    () => null,
  );
  const storedProfile = useMemo(
    () => parseMockCustomerProfile(snapshot),
    [snapshot],
  );

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<MockCustomerProfile>({
    firstName: "",
    lastName: "",
    preferredName: "",
    phone: "",
  });
  const [errors, setErrors] = useState<ProfileFieldErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const baseProfile: MockCustomerProfile = {
    firstName: user?.profile?.first_name?.trim() || "",
    lastName: user?.profile?.last_name?.trim() || "",
    preferredName: user?.profile?.preferred_name ?? "",
    phone: user?.phone ?? "",
  };
  const profile = storedProfile ?? baseProfile;

  const effectivePreferredName = profile.preferredName.trim();
  const fullName = [profile.firstName, profile.lastName]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
  const identityName =
    effectivePreferredName || fullName || getCustomerDisplayName(user);
  const initials = getCustomerInitials(identityName);

  const role = labelFor(ROLE_LABELS, user?.role);
  const status = labelFor(STATUS_LABELS, user?.status);

  function startEditing() {
    setDraft({
      firstName: profile.firstName,
      lastName: profile.lastName,
      preferredName: profile.preferredName,
      phone: profile.phone,
    });
    setErrors({});
    setSaveError(null);
    setStatusMessage(null);
    setEditing(true);
  }

  function cancelEditing() {
    setErrors({});
    setSaveError(null);
    setStatusMessage(null);
    setEditing(false);
  }

  function updateDraft(field: keyof MockCustomerProfile, value: string) {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate(): ProfileFieldErrors {
    const next: ProfileFieldErrors = {};
    if (!draft.firstName.trim()) next.firstName = "Enter your first name.";
    if (!draft.lastName.trim()) next.lastName = "Enter your last name.";
    if (draft.preferredName.trim().length > 40) {
      next.preferredName = "Preferred name must be 40 characters or fewer.";
    }
    if (!draft.phone.trim()) {
      next.phone = "Enter a phone number so we can reach you about deliveries.";
    } else if (!PHONE_PATTERN.test(draft.phone.trim())) {
      next.phone = "Enter a valid phone number.";
    }
    return next;
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!userId) {
      setSaveError("We couldn't save your changes. Please sign in again.");
      return;
    }

    const nextProfile: MockCustomerProfile = {
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      preferredName: draft.preferredName.trim(),
      phone: draft.phone.trim(),
    };

    if (!writeMockCustomerProfile(userId, nextProfile)) {
      setSaveError(
        "We couldn't save your changes on this device. Your browser may be blocking local storage.",
      );
      return;
    }

    setEditing(false);
    setSaveError(null);
    setStatusMessage("Profile updated — saved on this device.");
  }

  return (
    <CustomerDashboardShell activeHref={PROFILE_PATH}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="font-outfit text-xs text-midnight-party/60">
              My account / My profile
            </p>
            <h1 className="mt-2 font-oswald text-3xl font-bold uppercase tracking-wide text-midnight-party sm:text-4xl">
              Your profile
            </h1>
            <p className="mt-2 font-outfit text-sm text-midnight-party/70">
              The details we use to reach you and keep your orders moving.
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-dashed border-lilac-luster/30 bg-lilac-luster/5 px-3 py-1.5 font-outfit text-[11.5px] font-medium text-midnight-party/65">
              <Info
                className="h-3.5 w-3.5 shrink-0 text-lilac-luster"
                aria-hidden="true"
              />
              Demo mode — changes saved on this device only
            </p>
          </div>
          {!editing ? (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-midnight-party/15 bg-white px-5 py-3 font-outfit text-sm font-semibold text-midnight-party transition hover:border-radiant-rose hover:text-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
            >
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              Edit profile
            </button>
          ) : null}
        </div>

        <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_12px_32px_rgba(51,16,56,0.06)] sm:p-8">
          <div className="flex flex-col gap-4 border-b border-midnight-party/10 pb-5 sm:flex-row sm:items-center">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-offwhite font-oswald text-xl font-bold uppercase text-midnight-party ring-1 ring-midnight-party/10"
            >
              {initials || "PW"}
            </span>
            <div className="min-w-0">
              <p className="truncate font-oswald text-2xl font-semibold uppercase tracking-wide text-midnight-party">
                {identityName}
              </p>
              <p className="mt-0.5 truncate font-outfit text-sm text-midnight-party/60">
                {user?.email ?? "Email not available"}
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-offwhite px-3 py-1 font-outfit text-[11px] font-semibold uppercase tracking-wide text-midnight-party sm:ml-auto">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {status}
            </span>
          </div>

          {statusMessage ? (
            <p
              role="status"
              className="mt-5 flex items-center gap-2 rounded-xl border border-blue-lagoon/25 bg-blue-lagoon/10 px-4 py-3 font-outfit text-[13px] text-midnight-party"
            >
              <BadgeCheck
                className="h-4 w-4 shrink-0 text-blue-lagoon"
                aria-hidden="true"
              />
              {statusMessage}
            </p>
          ) : null}

          {saveError ? (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-radiant-rose/30 bg-radiant-rose/5 px-4 py-3 font-outfit text-[13px] leading-relaxed text-radiant-rose"
            >
              {saveError}
            </p>
          ) : null}

          {editing ? (
            <form
              onSubmit={handleSave}
              noValidate
              className="mt-6 flex flex-col gap-6"
            >
              <div>
                <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party sm:text-xl">
                  Personal details
                </h2>
                <p className="mt-1 font-outfit text-[13px] text-midnight-party/60">
                  Keep your name and phone number up to date so deliveries land
                  smoothly.
                </p>
              </div>

              <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                <CheckoutField
                  id={firstNameId}
                  label="First name"
                  error={errors.firstName}
                >
                  <input
                    id={firstNameId}
                    value={draft.firstName}
                    onChange={(event) =>
                      updateDraft("firstName", event.target.value)
                    }
                    autoComplete="given-name"
                    aria-invalid={Boolean(errors.firstName)}
                    className={checkoutInputClass}
                  />
                </CheckoutField>
                <CheckoutField
                  id={lastNameId}
                  label="Last name"
                  error={errors.lastName}
                >
                  <input
                    id={lastNameId}
                    value={draft.lastName}
                    onChange={(event) =>
                      updateDraft("lastName", event.target.value)
                    }
                    autoComplete="family-name"
                    aria-invalid={Boolean(errors.lastName)}
                    className={checkoutInputClass}
                  />
                </CheckoutField>
                <CheckoutField
                  id={preferredNameId}
                  label="Preferred name"
                  optional
                  error={errors.preferredName}
                >
                  <input
                    id={preferredNameId}
                    value={draft.preferredName}
                    onChange={(event) =>
                      updateDraft("preferredName", event.target.value)
                    }
                    autoComplete="nickname"
                    maxLength={40}
                    placeholder="What should we call you?"
                    aria-invalid={Boolean(errors.preferredName)}
                    className={checkoutInputClass}
                  />
                </CheckoutField>
                <CheckoutField
                  id={phoneId}
                  label="Phone number"
                  error={errors.phone}
                >
                  <input
                    id={phoneId}
                    type="tel"
                    inputMode="tel"
                    value={draft.phone}
                    onChange={(event) =>
                      updateDraft("phone", event.target.value)
                    }
                    autoComplete="tel"
                    placeholder="+233 20 000 0000"
                    aria-invalid={Boolean(errors.phone)}
                    className={checkoutInputClass}
                  />
                </CheckoutField>
              </div>

              <p className="font-outfit text-[12.5px] leading-relaxed text-midnight-party/55">
                Your sign-in email can&apos;t be changed here. In demo mode,
                these details are saved in this browser only.
              </p>

              <div className="flex flex-col-reverse gap-2 border-t border-midnight-party/10 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="rounded-full border border-midnight-party/15 px-4 py-2.5 font-outfit text-[13px] font-semibold text-midnight-party transition hover:border-midnight-party/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-midnight-party px-4 py-2.5 font-outfit text-[13px] font-semibold text-white transition hover:bg-radiant-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-luster"
                >
                  Save changes
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-6 flex flex-col gap-6">
              <div>
                <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party sm:text-xl">
                  Personal details
                </h2>
                <dl className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
                  <ProfileField
                    label="Full name"
                    value={fullName || "Not set"}
                  />
                  <ProfileField
                    label="Preferred name"
                    value={effectivePreferredName || "Not set"}
                  />
                  <ProfileField
                    label="Email address"
                    value={user?.email ?? "Not provided"}
                  />
                  <ProfileField
                    label="Phone number"
                    value={profile.phone.trim() || "Not provided"}
                  />
                </dl>
              </div>

              <div className="border-t border-midnight-party/10 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-oswald text-lg font-semibold uppercase tracking-wide text-midnight-party sm:text-xl">
                    Account details
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-offwhite px-2.5 py-1 font-outfit text-[10.5px] font-semibold uppercase tracking-wide text-midnight-party/70">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Read-only
                  </span>
                </div>
                <dl className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                  <ProfileField label="Account type" value={role} />
                  <ProfileField label="Account status" value={status} />
                  <ProfileField
                    label="Customer ID"
                    value={user?.id ?? "Not available"}
                    mono
                  />
                </dl>
              </div>
            </div>
          )}
        </section>
      </div>
    </CustomerDashboardShell>
  );
}
