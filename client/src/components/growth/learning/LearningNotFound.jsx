import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";

/** Learning page body when there is nothing to show: back link and the message, with a retry after a failed load. */
export function LearningNotFound({ backButton, message, onRetry }) {
  return (
    <section className="space-y-4">
      <PageHeader actions={backButton} />
      <ErrorBanner message={message} onRetry={onRetry} />
    </section>
  );
}
