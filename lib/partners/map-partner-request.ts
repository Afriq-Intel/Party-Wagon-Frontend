import type {
  OperationsPartnerApplication,
  OperationsPartnerApplicationStatus,
} from "@/types/operations-partners";
import type {
  PartnerApplicationPayload,
  PartnerCapability,
} from "@/types/partner-application";
import type {
  BackendAddress,
  BackendDarkstoreProfile,
  BackendPartnerCapability,
  BackendPartnerRequest,
  BackendServiceProviderProfile,
  RequestPartnerAccountRequest,
  SubmitPartnerRequestResult,
} from "@/lib/partners/types";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function formatAddress(address: BackendAddress | null | undefined): string {
  if (!address) return "";
  return [
    address.address_line_1,
    address.address_line_2,
    address.area,
    address.city,
    address.region,
    address.postal_code,
    address.country_code,
  ]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");
}

function getDarkstoreProfile(
  item: BackendPartnerRequest,
): BackendDarkstoreProfile | null {
  return item.darkstore_profiles ?? item.darkstore_profile ?? null;
}

function getServiceProviderProfile(
  item: BackendPartnerRequest,
): BackendServiceProviderProfile | null {
  return item.service_provider_profiles ?? item.service_provider_profile ?? null;
}

function inferCapabilities(
  item: BackendPartnerRequest,
): BackendPartnerCapability[] {
  if (Array.isArray(item.capabilities) && item.capabilities.length > 0) {
    return item.capabilities.filter(
      (capability): capability is BackendPartnerCapability =>
        capability === "darkstore" || capability === "service_provider",
    );
  }

  const capabilities: BackendPartnerCapability[] = [];
  if (getDarkstoreProfile(item)) capabilities.push("darkstore");
  if (getServiceProviderProfile(item)) capabilities.push("service_provider");
  return capabilities;
}

export function mapBackendCapability(
  capabilities: BackendPartnerCapability[],
): PartnerCapability {
  const hasDarkstore = capabilities.includes("darkstore");
  const hasService = capabilities.includes("service_provider");
  if (hasDarkstore && hasService) return "both";
  if (hasService) return "service_provider";
  return "darkstore";
}

export function mapBackendStatus(
  status: string | null | undefined,
): OperationsPartnerApplicationStatus {
  switch ((status ?? "").toLowerCase()) {
    case "pending":
      return "pending_verification";
    case "approved":
    case "active":
      return "approved";
    case "rejected":
    case "inactive":
    case "suspended":
      return "rejected";
    default:
      return "pending_verification";
  }
}

export function mapBackendPartnerRequest(
  item: BackendPartnerRequest,
): OperationsPartnerApplication {
  const capabilities = inferCapabilities(item);
  const capability = mapBackendCapability(capabilities);
  const darkstore = getDarkstoreProfile(item);
  const serviceProvider = getServiceProviderProfile(item);
  const address = formatAddress(darkstore?.address ?? undefined);
  const businessName =
    asString(item.trading_name) ||
    asString(item.legal_name) ||
    asString(darkstore?.store_name) ||
    "Unknown business";
  const submittedAt =
    asString(item.created_at) ||
    asString(item.updated_at) ||
    new Date().toISOString();
  const updatedAt = asString(item.updated_at) || submittedAt;
  const description =
    asString(serviceProvider?.business_description) ||
    asString(serviceProvider?.service_area_notes) ||
    "";

  return {
    id: item.id,
    referenceId: asString(item.partner_code) || item.id,
    businessName,
    contactName: asString(item.primary_contact_name) || "—",
    email: asString(item.contact_email) || "—",
    phone: asString(item.contact_phone) || "—",
    address,
    capability,
    businessCategories: [],
    description,
    productsOffered: capability === "service_provider" ? "" : "—",
    servicesOffered: capability === "darkstore" ? "" : description,
    documents: [],
    status: mapBackendStatus(item.status),
    submittedAt,
    updatedAt,
    rejectionReason: null,
    moreInfoMessage: null,
    reviewNotes: asString(item.onboarding_status)
      ? `Onboarding: ${item.onboarding_status}`
      : null,
    partnerId: item.status === "approved" || item.status === "active" ? item.id : null,
  };
}

/** Unwrap list payloads: raw array or common `{ data|items|results|partners|requests }` wrappers. */
export function extractBackendPartnerRequests(
  payload: unknown,
): BackendPartnerRequest[] {
  if (Array.isArray(payload)) {
    return payload.filter(
      (item): item is BackendPartnerRequest =>
        Boolean(asRecord(item)?.id && typeof asRecord(item)?.id === "string"),
    );
  }

  const record = asRecord(payload);
  if (!record) {
    throw new Error("Partner requests response was not a list");
  }

  for (const key of ["data", "items", "results", "partners", "requests"]) {
    const value = record[key];
    if (Array.isArray(value)) {
      return extractBackendPartnerRequests(value);
    }
  }

  throw new Error("Partner requests response was missing a list");
}

function slugCode(value: string, fallback: string): string {
  const slug = value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 10);
  return slug || fallback;
}

function inferCityFromAddress(address: string): string {
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return parts[parts.length - 1]!.slice(0, 128);
  }
  return "Accra";
}

export function mapPartnerApplicationPayloadToRequest(
  payload: PartnerApplicationPayload,
): RequestPartnerAccountRequest {
  const capabilities: BackendPartnerCapability[] =
    payload.capability === "both"
      ? ["darkstore", "service_provider"]
      : payload.capability === "service_provider"
        ? ["service_provider"]
        : ["darkstore"];

  const categoryNotes = payload.businessCategories.length
    ? `Categories: ${payload.businessCategories
        .map((category) => category.name)
        .join(", ")}.`
    : "";
  const descriptionParts = [payload.description.trim(), categoryNotes].filter(
    Boolean,
  );
  const description = descriptionParts.join(" ");

  const body: RequestPartnerAccountRequest = {
    legal_name: payload.businessName.trim(),
    trading_name: payload.businessName.trim(),
    primary_contact_name: payload.contactName.trim(),
    contact_email: payload.email.trim(),
    contact_phone: payload.phone.trim(),
    capabilities,
  };

  if (capabilities.includes("darkstore")) {
    const storeBase = slugCode(payload.businessName, "STORE");
    body.darkstore = {
      store_code: `DS-${storeBase}`.slice(0, 64),
      store_name: payload.businessName.trim().slice(0, 255),
      address: {
        address_line_1: payload.address.trim().slice(0, 255),
        city: inferCityFromAddress(payload.address),
        country_code: "GH",
      },
    };
  }

  if (capabilities.includes("service_provider")) {
    body.service_provider = {
      business_description: description.slice(0, 5000) || undefined,
      service_area_notes: payload.servicesOffered.trim().slice(0, 5000) || undefined,
    };
  }

  return body;
}

export function mapSubmitPartnerRequestResponse(
  payload: unknown,
  fallbackBusinessName: string,
): SubmitPartnerRequestResult {
  const record = asRecord(payload);
  const id = asString(record?.id);
  const partnerCode = asString(record?.partner_code);
  const reference =
    asString(record?.referenceId) ||
    asString(record?.reference_id) ||
    partnerCode ||
    id;

  if (reference) {
    return { referenceId: reference, id: id ?? undefined };
  }

  const slug = slugCode(fallbackBusinessName, "APP");
  return {
    referenceId: `PW-PA-${slug}-${Date.now().toString(36).toUpperCase()}`,
    id: id ?? undefined,
  };
}
