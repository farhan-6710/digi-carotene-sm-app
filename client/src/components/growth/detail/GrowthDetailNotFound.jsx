import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";

/** Detail page body when the item is missing: back link, disabled pager and the error. */
export function GrowthDetailNotFound({ backButton, entity, message }) {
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
