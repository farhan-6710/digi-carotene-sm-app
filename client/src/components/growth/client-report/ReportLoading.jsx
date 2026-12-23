import { ReportPreviewAccount } from "@/components/growth/client-report/ReportPreviewAccount";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

const ACCOUNT = { platform: "instagram", account_name: "Account name" };

// The shape of a report, while the chosen client loads
export function ReportLoading() {
  return (
    <LoadingSkeleton>
      <div className="raised-card px-4 pt-4 sm:px-5">
        <h2 className="text-base font-semibold">Client name</h2>
        <ReportPreviewAccount account={ACCOUNT} part={{ isPending: true }} />
      </div>
    </LoadingSkeleton>
  );
}
