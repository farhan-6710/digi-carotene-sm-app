import { CustomReportAccountsStep } from "@/features/growth-and-analytics/components/custom-report/CustomReportAccountsStep";
import { CustomReportDateStep } from "@/features/growth-and-analytics/components/custom-report/CustomReportDateStep";
import { CustomReportKindStep } from "@/features/growth-and-analytics/components/custom-report/CustomReportKindStep";
import { CustomReportPlatformStep } from "@/features/growth-and-analytics/components/custom-report/CustomReportPlatformStep";
import type { CustomReportBuilderFormProps } from "@/features/growth-and-analytics/types/customReportComponents";
import { Button } from "@/shared/ui/button";

export function CustomReportBuilderForm({
  values,
  accounts,
  isAccountsLoading,
  accountsEmpty,
  isGenerating,
  hasPdf,
  onKindChange,
  onPlatformChange,
  onAccountsChange,
  onPeriodChange,
  onDateChange,
  onGenerate,
  onDownload,
  onOpenEmail,
}: CustomReportBuilderFormProps) {
  const platformAccounts = accounts.filter(
    (account) => account.platform === values.platform,
  );


  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="space-y-6">
        <CustomReportKindStep
          values={values}
          onKindChange={onKindChange}
        />

        <CustomReportPlatformStep
          values={values}
          onPlatformChange={onPlatformChange}
        />

        <CustomReportAccountsStep
          values={values}
          platformAccounts={platformAccounts}
          isAccountsLoading={isAccountsLoading}
          accountsEmpty={accountsEmpty}
          onAccountsChange={onAccountsChange}
        />

        <CustomReportDateStep
          values={values}
          onPeriodChange={onPeriodChange}
          onDateChange={onDateChange}
        />

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
          {hasPdf ? (
            <>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={onDownload}
              >
                Download PDF
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={onOpenEmail}
              >
                Email PDF
              </Button>
            </>
          ) : null}
          <Button
            type="button"
            className="rounded-full"
            disabled={
              isGenerating ||
              accountsEmpty ||
              platformAccounts.length === 0 ||
              values.selectedAccountIds.length === 0
            }
            onClick={onGenerate}
          >
            {isGenerating ? "Generating…" : "Generate report"}
          </Button>
        </div>
      </div>
    </div>
  );
}
