import { GrowthDetailPager } from "@/features/growth-and-analytics/components/detail/GrowthDetailPager";
import type { GrowthDetailNotFoundProps } from "@/features/growth-and-analytics/types/detailComponents";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageHeader } from "@/shared/components/PageHeader";

/** Detail page body when the item is missing: back link, disabled pager and the error. */
export function GrowthDetailNotFound({ backButton, entity, message }: GrowthDetailNotFoundProps) {
  return (
    <section className="space-y-4">
      <PageHeader
        actions={
          <div className="flex w-full items-center justify-between gap-4">
            {backButton}
            <GrowthDetailPager
              entity={entity}
              previousHref={null}
              nextHref={null}
            />
          </div>
        }
      />
      <ErrorBanner message={message} />
    </section>
  );
}
