/**
 * Backend partner-request DTOs aligned with deployed Swagger schemas
 * (RequestPartnerAccountRequest + partners list records).
 */

export type BackendPartnerCapability = "darkstore" | "service_provider";

export type BackendPartnerStatus =
  | "pending"
  | "approved"
  | "active"
  | "inactive"
  | "rejected"
  | "suspended"
  | string;

export type BackendAddress = {
  address_line_1?: string | null;
  address_line_2?: string | null;
  area?: string | null;
  city?: string | null;
  region?: string | null;
  postal_code?: string | null;
  country_code?: string | null;
};

export type BackendDarkstoreProfile = {
  store_code?: string | null;
  store_name?: string | null;
  address?: BackendAddress | null;
  verification_status?: string | null;
};

export type BackendServiceProviderProfile = {
  business_description?: string | null;
  service_area_notes?: string | null;
  verification_status?: string | null;
};

/** Partner row returned by GET /partners/requests (fields may be partial). */
export type BackendPartnerRequest = {
  id: string;
  legal_name?: string | null;
  trading_name?: string | null;
  partner_code?: string | null;
  status?: BackendPartnerStatus | null;
  onboarding_status?: string | null;
  primary_contact_name?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  tax_identifier?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  approved_at?: string | null;
  capabilities?: BackendPartnerCapability[] | null;
  darkstore_profiles?: BackendDarkstoreProfile | null;
  darkstore_profile?: BackendDarkstoreProfile | null;
  service_provider_profiles?: BackendServiceProviderProfile | null;
  service_provider_profile?: BackendServiceProviderProfile | null;
};

export type RequestPartnerAccountRequest = {
  legal_name: string;
  contact_email: string;
  contact_phone: string;
  capabilities: BackendPartnerCapability[];
  trading_name?: string;
  primary_contact_name?: string;
  tax_identifier?: string;
  darkstore?: {
    store_code: string;
    store_name: string;
    address: {
      address_line_1: string;
      city: string;
      address_line_2?: string;
      area?: string;
      region?: string;
      postal_code?: string;
      country_code?: string;
    };
  };
  service_provider?: {
    business_description?: string;
    service_area_notes?: string;
  };
};

export type SubmitPartnerRequestResult = {
  referenceId: string;
  id?: string;
};
