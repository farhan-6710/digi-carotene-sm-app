import { format } from "date-fns";
import { useCallback, useMemo, useState } from "react";

import { useCustomReportPdf } from "@/features/growth-and-analytics/hooks/reports/useCustomReportPdf";
import {
  withAccounts,
  withKind,
  withPeriodId,
  withPlatform,
} from "@/features/growth-and-analytics/utils/reports/customReportForm";
import { listCustomReportAccounts } from "@/services/growth/customReportDocumentService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useCustomReportBuilder() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [values, setValues] = useState(() => ({
    kind: "organic",
    platform: "instagram",
    selectedAccountIds: [],
    periodId: "this_month",
    startDate: today,
    endDate: today,
  }));
  const pdf = useCustomReportPdf(values);
  const { clearPdf } = pdf;

  const loadAccounts = useCallback(
    () => listCustomReportAccounts(values.kind),
    [values.kind],
  );
  const { data: accounts, isLoading, error } = useFetch(loadAccounts, []);

  const platformAccounts = useMemo(
    () => accounts.filter((account) => account.platform === values.platform),
    [accounts, values.platform],
  );

  const setKind = (kind) => {
    setValues((prev) => withKind(prev, kind));
    clearPdf();
  };

  const setPlatform = (platform) => {
    setValues((prev) => withPlatform(prev, platform));
    clearPdf();
  };

  const setAccounts = (ids) => {
    setValues((prev) => withAccounts(prev, ids));
    clearPdf();
  };

  const setPeriodId = (periodId) => {
    setValues((prev) => withPeriodId(prev, periodId));
    clearPdf();
  };

  const setDate = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    clearPdf();
  };

  return {
    values,
    accounts: platformAccounts,
    isAccountsLoading: isLoading,
    accountsError: error,
    accountsEmpty: !isLoading && accounts.length === 0,
    isGenerating: pdf.isGenerating,
    hasPdf: pdf.hasPdf,
    setKind,
    setPlatform,
    setAccounts,
    setPeriodId,
    setDate,
    generate: pdf.generate,
    download: pdf.download,
    sendEmail: pdf.sendEmail,
  };
}
