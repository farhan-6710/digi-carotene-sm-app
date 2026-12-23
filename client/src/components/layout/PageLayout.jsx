import { AnimatePresence } from "framer-motion";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

// A page with its header, the error of its data and its content. tabs: the parts of the page, such as TasksTabs
export function PageLayout({
  heading,
  description,
  actions,
  tabs,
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
        tabs={tabs}
      />

      {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}

      {children}

      <AnimatePresence>{dialog}</AnimatePresence>
    </PageContent>
  );
}
