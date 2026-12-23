import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";

// Learning page body when there is nothing to show: back link and the message, with a retry after a failed load
export function LearningNotFound({ back, message, onRetry }) {
  return (
    <section className="space-y-4">
      <PageHeader heading="Learning" back={back} />
      <ErrorBanner message={message} onRetry={onRetry} />
    </section>
  );
}
