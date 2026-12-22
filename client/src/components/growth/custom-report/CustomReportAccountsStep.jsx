import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { CustomReportSection } from "@/components/growth/custom-report/CustomReportSection";
import { CUSTOM_REPORT_MAX_ACCOUNTS } from "@/constants/growth/reports/customReport";
import { MultiSelect } from "@/components/shared/MultiSelect";

/** Step 3: up to the allowed number of accounts. */
export function CustomReportAccountsStep({
  values,
  platformAccounts,
  isAccountsLoading,
  accountsEmpty,
  onAccountsChange,
}) {
  const accountOptions = platformAccounts.map((account) => ({
    value: account.id,
    label: account.label,
    group: account.caption,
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
      {isAccountsLoading ? (
        <RowsSkeleton />
      ) : accountsEmpty || platformAccounts.length === 0 ? (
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
