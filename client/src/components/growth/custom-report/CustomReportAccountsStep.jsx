import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { CustomReportSection } from "@/components/growth/custom-report/CustomReportSection";
import { CUSTOM_REPORT_MAX_ACCOUNTS } from "@/constants/growth/reports/customReport";
import { MultiSelect } from "@/components/shared/MultiSelect";
import { adAccountKindLabel, organicPlatformLabel } from "@/utils/growth/shared/platformConfig";

// Step 3: up to the allowed number of accounts. Empty after a failed load: the page shows the error
export function CustomReportAccountsStep({
  values,
  accounts,
  isLoading,
  hasError,
  onAccountsChange,
}) {
  const accountOptions = accounts.map((account) => ({
    value: account.id,
    label: account.account_name,
    group:
      values.kind === "organic"
        ? organicPlatformLabel(account.platform)
        : `${adAccountKindLabel(account.platform)} · ${account.client_name}`,
  }));

  return (
    <CustomReportSection
      title="3. Accounts"
      description={
        <>
          Select up to {CUSTOM_REPORT_MAX_ACCOUNTS} accounts for this PDF.
        </>
      }
    >
      {isLoading ? (
        <RowsSkeleton />
      ) : hasError ? null : accounts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No connected accounts for this platform. Add them in Manage Accounts.
        </p>
      ) : (
        <div className="max-w-xl">
          <MultiSelect
            id="custom-report-accounts"
            label="Accounts"
            value={values.selectedAccountIds}
            onChange={(next) =>
              onAccountsChange(next.slice(0, CUSTOM_REPORT_MAX_ACCOUNTS))
            }
            options={accountOptions}
            placeholder="Select accounts"
            emptyMessage="No accounts available."
          />
        </div>
      )}
    </CustomReportSection>
  );
}
