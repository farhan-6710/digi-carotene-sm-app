import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";

/** Learning page body when there is nothing to show: back link and the message. */
export function LearningNotFound({ backButton, message }) {
  return (
    <section className="space-y-4">
      <PageHeader actions={backButton} />
      <ErrorBanner message={message} />
    </section>
  );
}
