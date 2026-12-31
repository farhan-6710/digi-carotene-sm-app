import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { UpdateNumbersButton } from "@/components/results/shared/UpdateNumbersButton";
import { UpdateNumbersModal } from "@/components/results/shared/UpdateNumbersModal";
import { NumbersAgeNotice } from "@/components/results/shared/NumbersAgeNotice";
import { FadeIn } from "@/components/shared/FadeIn";
import { PageHeader } from "@/components/shared/PageHeader";
import { PageTabs } from "@/components/shared/PageTabs";
import { useAccountRefetch } from "@/hooks/results/shared/useAccountRefetch";
import { useAutomaticUpdate } from "@/hooks/results/shared/useAutomaticUpdate";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";
import { isSyncStale } from "@/utils/results/shared/syncAge";

// The top of a campaign, ad set or ad. It is the same on both tabs, so nothing moves when the other one opens.
// itemPaths: from useAdItemPaths
export function AdItemHeader({ name, itemPaths, activeTab, account }) {
  const { refetchAd, modalProps } = useAccountRefetch();
  const { isUpdating, hasFailed } = useAutomaticUpdate(account);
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
            <UpdateNumbersButton isUpdating={isUpdating} onClick={refetch} />
          </div>
        }
        tabs={
          <PageTabs
            label="Sections"
            items={[
              { id: "overview", label: "Overview", to: itemPaths.overviewPath },
              { id: "learning", label: "Learning", to: itemPaths.learningPath },
            ]}
            activeId={activeTab}
          />
        }
      />
      <FadeIn kind="heading" isStill={isSamePage}>
        <NumbersAgeNotice
          lastSyncedAt={account.last_synced_at}
          isStale={isSyncStale(account.last_synced_at)}
          onRefetch={refetch}
          isUpdating={isUpdating}
          hasFailed={hasFailed}
        />
      </FadeIn>
      <UpdateNumbersModal {...modalProps} />
    </>
  );
}
