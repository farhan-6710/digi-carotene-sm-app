import { CustomReportAccountsStep } from "@/components/growth/custom-report/CustomReportAccountsStep";
import { CustomReportDateStep } from "@/components/growth/custom-report/CustomReportDateStep";
import { CustomReportKindStep } from "@/components/growth/custom-report/CustomReportKindStep";
import { CustomReportPlatformStep } from "@/components/growth/custom-report/CustomReportPlatformStep";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

// The four steps of a custom report, and the buttons to make and download the PDF
export function CustomReportBuilderForm({
  values,
  accounts,
  isAccountsLoading,
  hasAccountsError,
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
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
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
          accounts={accounts}
          isLoading={isAccountsLoading}
          hasError={hasAccountsError}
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
            disabled={isGenerating || accounts.length === 0 || values.selectedAccountIds.length === 0}
            onClick={onGenerate}
          >
            {isGenerating ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {isGenerating ? "Generating…" : "Generate report"}
          </Button>
        </div>
      </div>
    </div>
  );
}
