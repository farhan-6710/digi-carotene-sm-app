import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { AdAccountFormDialog } from "@/components/growth/accounts/AdAccountFormDialog";
import { AdAccountsList } from "@/components/growth/accounts/AdAccountsList";
import { OrganicAccountFormDialog } from "@/components/growth/accounts/OrganicAccountFormDialog";
import { OrganicAccountsList } from "@/components/growth/accounts/OrganicAccountsList";
import { PageContent } from "@/components/layout/PageContent";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/growth/growthAccountsService";

// The list of connected organic accounts and the list of ad accounts
export function ConnectedAccountsPage() {
  // The open dialogs. No account means a new one
  const [isOrganicOpen, setIsOrganicOpen] = useState(false);
  const [editingOrganic, setEditingOrganic] = useState(null);
  const [isAdOpen, setIsAdOpen] = useState(false);
  const [editingAd, setEditingAd] = useState(null);

  // Fetch both lists using the Growth API
  const organic = useQuery({ queryKey: QUERY_KEYS.ORGANIC_ACCOUNTS(), queryFn: () => fetchOrganicAccounts() });
  const ads = useQuery({ queryKey: QUERY_KEYS.AD_ACCOUNTS(), queryFn: () => fetchAdAccounts() });

  const openOrganic = (account) => {
    setEditingOrganic(account);
    setIsOrganicOpen(true);
  };
  const openAd = (account) => {
    setEditingAd(account);
    setIsAdOpen(true);
  };

  return (
    <PageContent>
      <PageHeader
        heading="Settings"
        description="Connect and manage the organic profiles and ad accounts used across reports."
      />

      <SettingsTabs activeId="connected-accounts" />

      {organic.isError ? (
        <ErrorBanner message={organic.error.message} onRetry={() => void organic.refetch()} />
      ) : null}
      {organic.isLoadingError ? null : (
        <OrganicAccountsList
          accounts={organic.data ?? []}
          isLoading={organic.isPending}
          onAdd={() => openOrganic(null)}
          onEdit={openOrganic}
        />
      )}

      {ads.isError ? <ErrorBanner message={ads.error.message} onRetry={() => void ads.refetch()} /> : null}
      {ads.isLoadingError ? null : (
        <AdAccountsList
          accounts={ads.data ?? []}
          isLoading={ads.isPending}
          onAdd={() => openAd(null)}
          onEdit={openAd}
        />
      )}

      <OrganicAccountFormDialog account={editingOrganic} open={isOrganicOpen} onOpenChange={setIsOrganicOpen} />
      <AdAccountFormDialog account={editingAd} open={isAdOpen} onOpenChange={setIsAdOpen} />
    </PageContent>
  );
}
