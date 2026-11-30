import { RequireOperationsAuth } from "@/components/auth/RequireAuth";
import { OperationsShell } from "@/components/operations/OperationsShell";
import { OperationsOrdersProvider } from "@/lib/operations/orders-context";
import { PartnerApplicationsProvider } from "@/lib/operations/partner-applications-context";

/**
 * Workspace chrome for authenticated Operations pages.
 * Partner application + order mock state live here so sidebar badges and
 * queue pages share the same live counts after review actions.
 */
export default function OperationsWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireOperationsAuth>
      <PartnerApplicationsProvider>
        <OperationsOrdersProvider>
          <OperationsShell>{children}</OperationsShell>
        </OperationsOrdersProvider>
      </PartnerApplicationsProvider>
    </RequireOperationsAuth>
  );
}
