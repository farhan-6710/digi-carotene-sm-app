import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { PageContent } from "@/components/layout/PageContent";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";

// A detail page whose item is missing or did not load: the link back and the message. entity: "Campaign", "Ad set"…
// onRetry: only when it did not load
export function GrowthDetailError({ back, entity, message, onRetry }) {
  return (
    <PageContent>
      <PageHeader heading={entity} back={back} actions={<AskPulseButton />} />
      <ErrorBanner message={message} onRetry={onRetry} />
    </PageContent>
  );
}
