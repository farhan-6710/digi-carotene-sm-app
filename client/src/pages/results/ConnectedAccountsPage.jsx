import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { CircleAlert, Link2, Megaphone, Share2 } from "lucide-react";

import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { AccountsTable } from "@/components/results/accounts/AccountsTable";
import { AdAccountFormSheet } from "@/components/results/accounts/AdAccountFormSheet";
import { ConnectAccountMenu } from "@/components/results/accounts/ConnectAccountMenu";
import { OrganicAccountFormSheet } from "@/components/results/accounts/OrganicAccountFormSheet";
import { UpdateNumbersDialog } from "@/components/results/shared/UpdateNumbersDialog";
import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { StatsCards } from "@/components/shared/StatsCards";
import { CONNECTED_ACCOUNTS_PATH } from "@/constants/routes/settingsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAccountRefetch } from "@/hooks/results/shared/useAccountRefetch";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/results/connectedAccountsService";
import { filterAccountRows, toAccountRows } from "@/utils/results/accounts/accountRows";

// The cards above the list. A click shows only those accounts
const CARDS = [
  { id: "all", icon: Link2, label: "All accounts" },
  { id: "social", icon: Share2, label: "Social media" },
  { id: "ads", icon: Megaphone, label: "Ads" },
  { id: "problems", icon: CircleAlert, label: "Need attention" },
];

// Which accounts are connected for which client, and which of them have a problem
export function ConnectedAccountsPage() {
  const [show] = useUrlParam("show", "all", CARDS.map((card) => card.id));
  const canConnect = usePermission().can("results.create");
  // The open form: { kind, account, clientName }. No account connects a new one
  const [openForm, setOpenForm] = useState(null);
  const { refetchOrganic, refetchAd, dialogProps } = useAccountRefetch();

  // Fetch both kinds of accounts, and the clients for their names
  const social = useQuery({ queryKey: QUERY_KEYS.ORGANIC_ACCOUNTS(), queryFn: () => fetchOrganicAccounts() });
  const ads = useQuery({ queryKey: QUERY_KEYS.AD_ACCOUNTS(), queryFn: () => fetchAdAccounts() });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });

  const failed = [social, ads, clients].filter((query) => query.isError);
  const isLoading = social.isPending || ads.isPending || clients.isPending;
  const rows = toAccountRows({
    social: social.data ?? [],
    ads: ads.data ?? [],
    clientNames: new Map((clients.data ?? []).map((client) => [client.id, client.client_name])),
  });

  // Whether a card needs a list that did not load. Then its number is unknown, and its accounts are not shown
  const isMissing = (cardId) => (cardId !== "ads" && !social.data) || (cardId !== "social" && !ads.data);
  const cards = CARDS.map((card) => ({
    ...card,
    value: isMissing(card.id) ? "—" : filterAccountRows(rows, card.id).length,
    href: card.id === "all" ? CONNECTED_ACCOUNTS_PATH : `${CONNECTED_ACCOUNTS_PATH}?show=${card.id}`,
    isActive: card.id === show,
  }));

  const FormSheet = openForm?.kind === "ads" ? AdAccountFormSheet : OrganicAccountFormSheet;
  return (
    <PageLayout
      heading="Settings"
      description="Connect the social media and ad accounts of your clients to see their results."
      tabs={<SettingsTabs activeId="connected-accounts" />}
      actions={
        <>
          <AskPulseButton />
          {canConnect ? <ConnectAccountMenu onChoose={(kind) => setOpenForm({ kind, account: null })} /> : null}
        </>
      }
      error={failed[0]?.error.message}
      onRetry={() => failed.forEach((query) => void query.refetch())}
      dialog={
        <>
          <AnimatePresence>
            {openForm ? (
              <FormSheet account={openForm.account} clientName={openForm.clientName} onClose={() => setOpenForm(null)} />
            ) : null}
          </AnimatePresence>
          <UpdateNumbersDialog {...dialogProps} />
        </>
      }
    >
      <StatsCards cards={cards} isLoading={isLoading} />
      {!isLoading && isMissing(show) ? null : (
        <div>
          <AccountsTable
            title={CARDS.find((card) => card.id === show).label}
            rows={filterAccountRows(rows, show)}
            isLoading={isLoading}
            isFiltered={show !== "all"}
            onEdit={canConnect ? setOpenForm : undefined}
            onUpdateNumbers={({ kind, account }) => (kind === "ads" ? refetchAd(account) : refetchOrganic(account))}
          />
        </div>
      )}
    </PageLayout>
  );
}
