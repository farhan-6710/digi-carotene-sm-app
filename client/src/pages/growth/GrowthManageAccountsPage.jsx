import { AdAccountDialog } from "@/components/growth/accounts/AdAccountDialog";
import { AdAccountsList } from "@/components/growth/accounts/AdAccountsList";
import { OrganicAccountDialog } from "@/components/growth/accounts/OrganicAccountDialog";
import { OrganicAccountsList } from "@/components/growth/accounts/OrganicAccountsList";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { useManageAccounts } from "@/hooks/growth/accounts/useManageAccounts";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

export function GrowthManageAccountsPage() {
  const {
    organic,
    ads,
    isOrganicLoading,
    isAdsLoading,
    organicError,
    adsError,
    organicDialog,
    adDialog,
    openOrganicCreate,
    openOrganicEdit,
    openAdCreate,
    openAdEdit,
    backfillModal,
  } = useManageAccounts();

  return (
    <PageContent>
      <PageHeader
        heading="Manage Accounts"
        description="Connect and manage the organic profiles and ad accounts used across reports."
      />

      {organicError ? <ErrorBanner message={organicError} /> : null}
      {organicError && organic.length === 0 ? null : (
        <OrganicAccountsList
          accounts={organic}
          isLoading={isOrganicLoading}
          onAdd={openOrganicCreate}
          onEdit={openOrganicEdit}
        />
      )}

      {adsError ? <ErrorBanner message={adsError} /> : null}
      {adsError && ads.length === 0 ? null : (
        <AdAccountsList
          accounts={ads}
          isLoading={isAdsLoading}
          onAdd={openAdCreate}
          onEdit={openAdEdit}
        />
      )}

      <OrganicAccountDialog {...organicDialog} />
      <AdAccountDialog {...adDialog} />
      <GrowthRefetchModal {...backfillModal} />
    </PageContent>
  );
}
