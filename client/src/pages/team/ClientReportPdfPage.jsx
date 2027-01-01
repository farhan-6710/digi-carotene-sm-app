import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { ReportChoices } from "@/components/analytics-reports/client-report/ReportChoices";
import { ReportEmpty } from "@/components/analytics-reports/client-report/ReportEmpty";
import { ReportPreview } from "@/components/analytics-reports/client-report/ReportPreview";
import { PageLayout } from "@/components/layout/PageLayout";
import { AnalyticsReportsTabs } from "@/components/analytics-reports/AnalyticsReportsTabs";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { REPORT_START_PERIOD } from "@/constants/analytics-reports/client-report/clientReport";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/results/connectedAccountsService";
import { fetchOrganisation } from "@/services/organisation/organisationService";
import { buildReportClients } from "@/utils/analytics-reports/client-report/reportClients";
import { findPeriodProblem } from "@/utils/analytics-reports/client-report/reportPeriod";
import { toIsoDay } from "@/utils/shared/isoDay";

// Next to the choices: why there is no report, a skeleton, or the preview of the report
function ClientReportContent({ isLoading, organisation, client, accounts, from, to }) {
  const periodProblem = findPeriodProblem(from, to);

  if (periodProblem) return <ErrorBanner message={periodProblem} />;
  if (isLoading) {
    return (
      <div className="card-surface px-4 sm:px-5">
        <RowsSkeleton rows={6} />
      </div>
    );
  }
  if (!client || client.accounts.length === 0) return <ReportEmpty client={client} />;
  return <ReportPreview organisation={organisation} client={client} accounts={accounts} from={from} to={to} />;
}

// Analytics & Reports → Client report: choose a client, see what is in the report, then download it as a PDF or send it by email.
// The address holds the client
export function ClientReportPdfPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [leftOutIds, setLeftOutIds] = useState([]);
  const { range, periodProps } = usePeriod(REPORT_START_PERIOD);
  const from = toIsoDay(range.from);
  const to = toIsoDay(range.to);

  // Fetch the clients, all connected accounts and the organisation, whose name and email are in the PDF
  const clientsQuery = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });
  const organicQuery = useQuery({ queryKey: QUERY_KEYS.ORGANIC_ACCOUNTS(), queryFn: () => fetchOrganicAccounts() });
  const adsQuery = useQuery({ queryKey: QUERY_KEYS.AD_ACCOUNTS(), queryFn: () => fetchAdAccounts() });
  const organisationQuery = useQuery({ queryKey: QUERY_KEYS.ORGANISATION, queryFn: fetchOrganisation });
  const queries = [clientsQuery, organicQuery, adsQuery, organisationQuery];
  const failed = queries.filter((query) => query.isError);
  const isLoaded = queries.every((query) => query.data);

  const clients = isLoaded ? buildReportClients(clientsQuery.data, [...organicQuery.data, ...adsQuery.data]) : [];
  // Who has only one client with accounts needs no choice
  const withAccounts = clients.filter((client) => client.accounts.length > 0);
  const chosenId = searchParams.get("client") ?? (withAccounts.length === 1 ? withAccounts[0].id : null);
  const client = clients.find((one) => one.id === chosenId);
  const accounts = client?.accounts.filter((account) => !leftOutIds.includes(account.id)) ?? [];

  const changeClient = (id) => {
    setLeftOutIds([]);
    setSearchParams(id ? { client: id } : {}, { replace: true });
  };

  return (
    <PageLayout
      heading="Analytics & Reports"
      description="Choose a client to download their results as a PDF, or to send them by email."
      tabs={<AnalyticsReportsTabs activeId="client-report" />}
      actions={<AskPulseButton />}
      error={failed[0]?.error.message}
      onRetry={() => failed.forEach((query) => void query.refetch())}
    >
      {failed.length > 0 && !isLoaded ? null : (
        <div className="grid items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
          <ReportChoices
            clients={clients}
            isLoading={!isLoaded}
            client={client}
            leftOutIds={leftOutIds}
            periodProps={periodProps}
            onClientChange={changeClient}
            onLeftOutChange={setLeftOutIds}
          />
          <ClientReportContent
            isLoading={!isLoaded && Boolean(chosenId)}
            organisation={organisationQuery.data}
            client={client}
            accounts={accounts}
            from={from}
            to={to}
          />
        </div>
      )}
    </PageLayout>
  );
}
