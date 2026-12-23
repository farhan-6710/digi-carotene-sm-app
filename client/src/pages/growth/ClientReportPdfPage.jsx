import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

import { CustomReportBuilderForm } from "@/components/growth/custom-report/CustomReportBuilderForm";
import { EmailReportDialog } from "@/components/growth/custom-report/EmailReportDialog";
import { PageContent } from "@/components/layout/PageContent";
import { ReportsTabs } from "@/components/reports/ReportsTabs";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { REPORT_FILE_PREFIX } from "@/constants/growth/reports/customReport";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import { buildCustomReport } from "@/utils/growth/reports/buildCustomReport";
import { withAccounts, withKind, withPeriodId, withPlatform } from "@/utils/growth/reports/customReportForm";
import { buildCustomReportPdfBlob, downloadBlob } from "@/utils/growth/reports/customReportPdf";
import { resolveCustomReportPeriod, validateCustomReportRange } from "@/utils/growth/reports/customReportPeriod";
import { showToast } from "@/utils/shared/showToast";

const NO_ACCOUNTS = [];

// Pick accounts and a period, then make a PDF with their numbers
export function ClientReportPdfPage() {
  const [values, setValues] = useState(() => {
    const today = format(new Date(), "yyyy-MM-dd");
    return {
      kind: "organic",
      platform: "instagram",
      selectedAccountIds: [],
      periodId: "this_month",
      startDate: today,
      endDate: today,
    };
  });
  const [isEmailOpen, setIsEmailOpen] = useState(false);
  const isOrganic = values.kind === "organic";

  // Fetch the organic or the ad accounts
  const accountsQuery = useQuery({
    queryKey: isOrganic ? QUERY_KEYS.ORGANIC_ACCOUNTS() : QUERY_KEYS.AD_ACCOUNTS(),
    queryFn: () => (isOrganic ? fetchOrganicAccounts() : fetchAdAccounts()),
  });
  const accounts = (accountsQuery.data ?? NO_ACCOUNTS).filter((account) => account.platform === values.platform);

  // Load the numbers and make the PDF in the browser. The finished report is report.data: { pdf, from, to, accountCount }
  const report = useMutation({
    mutationFn: async (input) => ({
      pdf: await buildCustomReportPdfBlob(await buildCustomReport(input)),
      from: input.from,
      to: input.to,
      accountCount: input.accountIds.length,
    }),
  });

  // Any change to the form throws the finished PDF away, as it no longer fits
  const changeForm = (newValues) => {
    setValues(newValues);
    report.reset();
  };

  const generate = () => {
    const { from, to } = resolveCustomReportPeriod(values.periodId, values.startDate, values.endDate);
    const rangeError = validateCustomReportRange(from, to);
    if (rangeError) {
      showToast("error", rangeError);
      return;
    }
    // These run only while the form is still the same
    report.mutate(
      { kind: values.kind, accountIds: values.selectedAccountIds, from, to },
      {
        onSuccess: () => showToast("success", "Report PDF ready — download or email it."),
        onError: (error) => showToast("error", error.message),
      },
    );
  };

  return (
    <PageContent>
      <PageHeader
        heading="Reports"
        description="Pick organic or ads accounts and a date range — numbers match Social media and Ads for the same period."
      />

      <ReportsTabs activeId="client-report" />

      {accountsQuery.isError ? (
        <ErrorBanner message={accountsQuery.error.message} onRetry={() => void accountsQuery.refetch()} />
      ) : null}

      <CustomReportBuilderForm
        values={values}
        accounts={accounts}
        isAccountsLoading={accountsQuery.isPending}
        hasAccountsError={accountsQuery.isLoadingError}
        isGenerating={report.isPending}
        hasPdf={Boolean(report.data)}
        onKindChange={(kind) => changeForm(withKind(values, kind))}
        onPlatformChange={(platform) => changeForm(withPlatform(values, platform))}
        onAccountsChange={(ids) => changeForm(withAccounts(values, ids))}
        onPeriodChange={(periodId) => changeForm(withPeriodId(values, periodId))}
        onDateChange={(field, date) => changeForm({ ...values, [field]: date })}
        onGenerate={generate}
        onDownload={() => downloadBlob(report.data.pdf, `${REPORT_FILE_PREFIX}-${Date.now()}.pdf`)}
        onOpenEmail={() => setIsEmailOpen(true)}
      />

      <EmailReportDialog report={report.data} open={isEmailOpen} onOpenChange={setIsEmailOpen} />
    </PageContent>
  );
}
