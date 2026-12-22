import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";

export function PageShell({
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
