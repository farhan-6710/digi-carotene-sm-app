import { AdAccountDialog } from "@/features/growth-and-analytics/components/accounts/AdAccountDialog";
import { AdAccountsList } from "@/features/growth-and-analytics/components/accounts/AdAccountsList";
import { OrganicAccountDialog } from "@/features/growth-and-analytics/components/accounts/OrganicAccountDialog";
import { OrganicAccountsList } from "@/features/growth-and-analytics/components/accounts/OrganicAccountsList";
import { GrowthRefetchModal } from "@/features/growth-and-analytics/components/shared/GrowthRefetchModal";
import { useManageAccounts } from "@/features/growth-and-analytics/hooks/accounts/useManageAccounts";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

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
