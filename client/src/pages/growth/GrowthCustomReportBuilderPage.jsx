import { CustomReportBuilderForm } from "@/components/growth/custom-report/CustomReportBuilderForm";
import { useCustomReportBuilder } from "@/hooks/growth/reports/useCustomReportBuilder";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

export function GrowthCustomReportBuilderPage() {
  const {
    values,
    accounts,
    isAccountsLoading,
    accountsError,
    accountsEmpty,
    isGenerating,
    hasPdf,
    setKind,
    setPlatform,
    setAccounts,
    setPeriodId,
    setDate,
    generate,
    download,
    sendEmail,
  } = useCustomReportBuilder();

  return (
    <PageContent>
      <PageHeader
        heading="Custom Report Builder"
        description="Pick organic or ads accounts and a date range — numbers match Content Performance / Campaign Analytics for the same period."
      />

      {accountsError ? <ErrorBanner message={accountsError} /> : null}

      <CustomReportBuilderForm
        values={values}
        accounts={accounts}
        isAccountsLoading={isAccountsLoading}
        accountsEmpty={accountsEmpty}
        isGenerating={isGenerating}
        hasPdf={hasPdf}
        onKindChange={setKind}
        onPlatformChange={setPlatform}
        onAccountsChange={setAccounts}
        onPeriodChange={setPeriodId}
        onDateChange={setDate}
        onGenerate={() => void generate()}
        onDownload={download}
        onOpenEmail={sendEmail}
      />

    </PageContent>
  );
}
