import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

export function PageLayout({
  heading,
  description,
  actions,
  error = null,
  onRetry,
  children,
  dialog,
}) {
  return (
    <PageContent>
      <PageHeader
        heading={heading}
        description={description}
        actions={actions}
      />

      {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}

      {children}

      {dialog}
    </PageContent>
  );
}
