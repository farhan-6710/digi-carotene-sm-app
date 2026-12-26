import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PageHeader } from "@/components/shared/PageHeader";
import { PageTabs } from "@/components/shared/PageTabs";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";
import { isSyncStale } from "@/utils/growth/shared/syncAge";

// The top of a campaign, ad set or ad. It is the same on both tabs, so nothing moves when the other one opens.
// itemPaths: from useAdItemPaths
export function AdItemHeader({ name, itemPaths, activeTab, account }) {
  const { refetchAd, modalProps } = useAccountRefetch();
  const isSamePage = useIsSamePage(name);
  const refetch = () => refetchAd(account);

  return (
    <>
      <PageHeader
        heading={name}
        oneSmallAction
        back={itemPaths.back}
        actions={
          // One item, so the two icons stay side by side next to a long name
          <div className="flex gap-2">
            <AskPulseButton />
            <GrowthRefetchButton disabled={modalProps.open} onClick={refetch} />
          </div>
        }
        tabs={
          <PageTabs
            label={`Parts of this ${itemPaths.label}`}
            items={[
              { id: "overview", label: "Overview", to: itemPaths.overviewPath },
              { id: "learning", label: "Learning", to: itemPaths.learningPath },
            ]}
            activeId={activeTab}
          />
        }
      />
      <FadeIn kind="heading" isStill={isSamePage}>
        <GrowthStaleDataBanner
          lastSyncedAt={account.last_synced_at}
          isStale={isSyncStale(account.last_synced_at)}
          onRefetch={refetch}
          refetchDisabled={modalProps.open}
        />
      </FadeIn>
      <GrowthRefetchModal {...modalProps} />
    </>
  );
}
