import { BackLink } from "@/components/shared/BackLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { cn } from "@/lib/utils";

// The top of a page: a link back, the one main title with the actions beside it, a quiet line below, then the tabs.
// back: { to, label }. actions: buttons, inputs or a PeriodPicker. tabs: the parts of the page, such as TasksTabs.
// oneSmallAction: the actions are only icons on a phone, so they stay beside the first line of a long title
export function PageHeader({ heading, description, back, actions, tabs, oneSmallAction = false }) {
  const { organisation_name } = useOrganisation();
  usePageInfo(heading, { siteName: organisation_name });

  // With another tab of the same page the title is already there, so it stands still
  // The link back stays where the page of one record had it while it was loading
  const isSameBackLink = useIsSamePage(back?.label);
  const isSamePage = useIsSamePage(heading);

  // Only a title that is too long for a phone puts the actions below it
  return (
    <header className="flex flex-col gap-controls">
      {back ? (
        <FadeIn kind="heading" isStill={isSamePage || isSameBackLink}>
          <BackLink {...back} />
        </FadeIn>
      ) : null}
      <div className="space-y-1.5 sm:space-y-0.5">
        <div
          className={cn(
            "flex min-h-9 items-center justify-between gap-x-4 gap-y-3 lg:flex-nowrap",
            oneSmallAction ? "max-sm:items-start sm:flex-wrap" : "flex-wrap",
          )}
        >
          <FadeIn kind="heading" isStill={isSamePage} className={cn("flex min-w-0 items-center", oneSmallAction && "max-sm:min-h-9")}>
            <h1 className="page-title">{heading}</h1>
          </FadeIn>
          {actions ? (
            <FadeIn
              kind="heading"
              isStill={isSamePage}
              className={cn("flex flex-wrap items-center gap-controls lg:shrink-0 lg:justify-end", oneSmallAction && "max-sm:shrink-0")}
            >
              {actions}
            </FadeIn>
          ) : null}
        </div>
        {description ? (
          <FadeIn as="p" kind="heading" isStill={isSamePage} className="max-w-2xl text-muted-foreground">
            {description}
          </FadeIn>
        ) : null}
      </div>
      {tabs ? (
        <FadeIn kind="heading" isStill={isSamePage} className="empty:hidden">
          {tabs}
        </FadeIn>
      ) : null}
    </header>
  );
}
