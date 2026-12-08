import { createPortal } from "react-dom";

import { useCrmHeaderSlot } from "@/features/crm/providers/crmHeaderSlotContext";
import type { CrmSectionProps } from "@/features/crm/types/components";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";

/** Body of one CRM tab: its actions go up into the shared header, the rest renders here. */
export function CrmSection({ actions, error = null, onRetry, dialog, children }: CrmSectionProps) {
  const slot = useCrmHeaderSlot();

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
