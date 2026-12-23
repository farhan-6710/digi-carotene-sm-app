import { createPortal } from "react-dom";

import { useCrmHeaderActions } from "@/providers/crmHeaderActionsContext";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";

// Body of one CRM tab: its actions go up into the shared header, the rest renders here
export function CrmSection({ actions, error = null, onRetry, dialog, children }) {
  const headerActions = useCrmHeaderActions();

  return (
    <>
      {actions && headerActions ? createPortal(actions, headerActions) : null}
      <PageContent className="space-y-5">
        {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}
        {children}
      </PageContent>
      {dialog}
    </>
  );
}
