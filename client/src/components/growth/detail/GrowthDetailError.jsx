import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";

// A detail page whose item is missing or did not load: the back link, a disabled pager and the message.
// onRetry: only when it did not load
export function GrowthDetailError({ backButton, entity, message, onRetry }) {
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
      <ErrorBanner message={message} onRetry={onRetry} />
    </section>
  );
}
