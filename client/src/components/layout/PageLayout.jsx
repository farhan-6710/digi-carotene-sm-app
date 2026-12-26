import { AnimatePresence } from "framer-motion";

import { PageContent } from "@/components/layout/PageContent";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PageHeader } from "@/components/shared/PageHeader";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";

// A page with its header, the error of its data and its content. tabs: the parts of the page, such as TasksTabs.
// controls: the row below the header that chooses what is shown, such as a ViewSwitch. It comes in once, after the header.
// wideAction: an action such as a PeriodPicker. On a phone it stands below the tabs, so it does not push them down
export function PageLayout({
  heading,
  description,
  actions,
  wideAction,
  tabs,
  controls,
  error = null,
  onRetry,
  children,
  dialog,
}) {
  const isSamePage = useIsSamePage(heading);

  return (
    <PageContent>
      <PageHeader
        heading={heading}
        description={description}
        actions={
          wideAction ? (
            <>
              {actions}
              <div className="max-sm:hidden">{wideAction}</div>
            </>
          ) : (
            actions
          )
        }
        tabs={tabs}
      />

      {wideAction ? (
        <FadeIn kind="heading" isStill={isSamePage} className="*:w-full *:max-w-none *:text-sm sm:hidden">
          {wideAction}
        </FadeIn>
      ) : null}
      {controls ? (
        <FadeIn kind="heading" isStill={isSamePage}>
          {controls}
        </FadeIn>
      ) : null}

      {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}

      {children}

      <AnimatePresence>{dialog}</AnimatePresence>
    </PageContent>
  );
}
