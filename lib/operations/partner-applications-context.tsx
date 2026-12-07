"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getPartnerAccountsSnapshot,
  provisionPartnerAccountFromApplication,
  subscribePartnerStore,
} from "@/lib/auth/partner-mock-store";
import { isAuthMockEnabled } from "@/lib/auth/mock";
import { AuthApiError } from "@/lib/auth/api-error";
import {
  clonePartnerApplication,
  countPendingPartnerApplications,
  countTotalPartnerApplications,
} from "@/lib/data/operations-partner-applications";
import {
  approvePartnerRequest,
  fetchPartnerRequests,
} from "@/lib/partners/api";
import { upsertMockPartnerApplication } from "@/lib/operations/partner-applications-mock-store";
import type {
  OperationsPartnerAccount,
  OperationsPartnerApplication,
  PartnerApplicationDecision,
  PartnerApplicationDecisionResult,
} from "@/types/operations-partners";

type PartnerApplicationsLoadStatus = "loading" | "ready" | "error";

type PartnerApplicationsContextValue = {
  applications: OperationsPartnerApplication[];
  partners: OperationsPartnerAccount[];
  totalCount: number;
  pendingCount: number;
  partnerDirectoryCount: number;
  loadStatus: PartnerApplicationsLoadStatus;
  loadError: string | null;
  refreshApplications: () => Promise<void>;
  getApplication: (
    applicationId: string,
  ) => OperationsPartnerApplication | undefined;
  getPartner: (partnerId: string) => OperationsPartnerAccount | undefined;
  getPartnerByApplicationId: (
    applicationId: string,
  ) => OperationsPartnerAccount | undefined;
  applyDecision: (
    applicationId: string,
    decision: PartnerApplicationDecision,
  ) => Promise<PartnerApplicationDecisionResult | null>;
};

const PartnerApplicationsContext =
  createContext<PartnerApplicationsContextValue | null>(null);

function canDecideApplication(
  application: OperationsPartnerApplication,
): boolean {
  return (
    application.status === "pending_verification" ||
    application.status === "more_info_required"
  );
}

function applyMockDecisionLocally(
  current: OperationsPartnerApplication,
  decision: PartnerApplicationDecision,
): PartnerApplicationDecisionResult {
  const next = clonePartnerApplication(current);
  next.updatedAt = new Date().toISOString();

  let partner: OperationsPartnerAccount | null = null;
  let partnerCreated = false;

  if (decision.type === "approve") {
    next.status = "approved";
    next.rejectionReason = null;
    next.moreInfoMessage = null;

    const provisioned = provisionPartnerAccountFromApplication(next);
    partner = provisioned.partner;
    partnerCreated = provisioned.created;
    next.partnerId = provisioned.partner.partnerId;
    next.reviewNotes = provisioned.created
      ? `Partner account ${provisioned.partner.partnerId} created. Temporary credentials marked as sent securely (password not shown in Operations).`
      : `Partner account ${provisioned.partner.partnerId} already exists. Duplicate provisioning skipped.`;
  } else if (decision.type === "reject") {
    next.status = "rejected";
    next.rejectionReason = decision.reason.trim();
    next.moreInfoMessage = null;
  } else {
    next.status = "more_info_required";
    next.moreInfoMessage = decision.message.trim();
    next.rejectionReason = null;
  }

  const persisted = upsertMockPartnerApplication(next);
  return { application: persisted, partner, partnerCreated };
}

export function PartnerApplicationsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [applications, setApplications] = useState<
    OperationsPartnerApplication[]
  >([]);
  const [partners, setPartners] = useState(getPartnerAccountsSnapshot);
  const [loadStatus, setLoadStatus] =
    useState<PartnerApplicationsLoadStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  // Prevents overlapping approve/reject clicks on the same application.
  const pendingDecisionIdsRef = useRef<Set<string>>(new Set());

  const refreshApplications = useCallback(async () => {
    setLoadStatus("loading");
    setLoadError(null);
    try {
      const next = await fetchPartnerRequests();
      setApplications(next);
      setLoadStatus("ready");
    } catch (error) {
      setApplications([]);
      setLoadStatus("error");
      setLoadError(
        error instanceof AuthApiError
          ? error.message
          : "Unable to load partner requests.",
      );
    }
  }, []);

  useEffect(() => {
    void refreshApplications();
  }, [refreshApplications]);

  useEffect(() => {
    return subscribePartnerStore(() => {
      setPartners(getPartnerAccountsSnapshot());
    });
  }, []);

  const getApplication = useCallback(
    (applicationId: string) =>
      applications.find((application) => application.id === applicationId),
    [applications],
  );

  const getPartner = useCallback(
    (partnerId: string) =>
      partners.find((partner) => partner.partnerId === partnerId),
    [partners],
  );

  const getPartnerByApplicationId = useCallback(
    (applicationId: string) =>
      partners.find((partner) => partner.applicationId === applicationId),
    [partners],
  );

  const applyDecision = useCallback(
    async (
      applicationId: string,
      decision: PartnerApplicationDecision,
    ): Promise<PartnerApplicationDecisionResult | null> => {
      const current = applications.find(
        (application) => application.id === applicationId,
      );
      if (!current) return null;

      if (!canDecideApplication(current)) {
        throw new AuthApiError(
          `This application is already ${current.status.replace(/_/g, " ")}.`,
          409,
        );
      }

      if (pendingDecisionIdsRef.current.has(applicationId)) {
        throw new AuthApiError(
          "A decision is already being saved for this application.",
          409,
        );
      }

      pendingDecisionIdsRef.current.add(applicationId);

      try {
        if (isAuthMockEnabled()) {
          const result = applyMockDecisionLocally(current, decision);
          setApplications((prev) =>
            prev.map((application) =>
              application.id === applicationId
                ? clonePartnerApplication(result.application)
                : application,
            ),
          );
          return result;
        }

        if (decision.type !== "approve") {
          throw new AuthApiError(
            decision.type === "reject"
              ? "Rejecting partner applications is not available on the live API yet. The confirmed endpoint is POST /admin/partners/{id}/approve only."
              : "Requesting more information is not available on the live API yet. The confirmed endpoint is POST /admin/partners/{id}/approve only.",
            501,
          );
        }

        // Live approve — persist on the server first, then reconcile from GET list.
        await approvePartnerRequest(current.id);
        const refreshed = await fetchPartnerRequests();
        setApplications(refreshed);

        const updated =
          refreshed.find((application) => application.id === applicationId) ??
          null;

        if (!updated) {
          throw new AuthApiError(
            "Approval succeeded, but the application could not be found after refresh.",
            500,
          );
        }

        if (updated.status !== "approved") {
          throw new AuthApiError(
            "Approval succeeded, but the application is not marked approved yet. Refresh and try again if needed.",
            500,
          );
        }

        return {
          application: updated,
          partner: null,
          partnerCreated: Boolean(updated.partnerId),
        };
      } finally {
        pendingDecisionIdsRef.current.delete(applicationId);
      }
    },
    [applications],
  );

  const totalCount = useMemo(
    () => countTotalPartnerApplications(applications),
    [applications],
  );

  const pendingCount = useMemo(
    () => countPendingPartnerApplications(applications),
    [applications],
  );

  const partnerDirectoryCount = partners.length;

  const value = useMemo(
    () => ({
      applications,
      partners,
      totalCount,
      pendingCount,
      partnerDirectoryCount,
      loadStatus,
      loadError,
      refreshApplications,
      getApplication,
      getPartner,
      getPartnerByApplicationId,
      applyDecision,
    }),
    [
      applications,
      partners,
      totalCount,
      pendingCount,
      partnerDirectoryCount,
      loadStatus,
      loadError,
      refreshApplications,
      getApplication,
      getPartner,
      getPartnerByApplicationId,
      applyDecision,
    ],
  );

  return (
    <PartnerApplicationsContext.Provider value={value}>
      {children}
    </PartnerApplicationsContext.Provider>
  );
}

export function usePartnerApplications() {
  const context = useContext(PartnerApplicationsContext);
  if (!context) {
    throw new Error(
      "usePartnerApplications must be used within PartnerApplicationsProvider",
    );
  }
  return context;
}
