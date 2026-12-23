import { createPortal } from "react-dom";

import { useCrmHeaderActions } from "@/providers/crmHeaderActionsContext";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";

/** Body of one CRM tab: its actions go up into the shared header, the rest renders here. */
export function CrmSection({ actions, error = null, onRetry, dialog, children }) {
  const slot = useCrmHeaderActions();

  return (
    <>
      {actions && slot ? createPortal(actions, slot) : null}
      <PageContent className="space-y-5">
        {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}
        {children}
      </PageContent>
      {dialog}
    </>
  );
}
