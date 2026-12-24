import { BackLink } from "@/components/shared/BackLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";
import { cn } from "@/lib/utils";

// The top of a page: a link back, the one main title with the actions beside it, a line of text below, then the tabs.
// back: { to, label }. actions: buttons, inputs or a PeriodPicker. tabs: the parts of the page, such as TasksTabs.
// oneSmallAction: the actions are only icons on a phone, so they stay beside the first line of a long title
export function PageHeader({ heading, description, back, actions, tabs, oneSmallAction = false }) {
  // With another tab of the same page the title is already there, so it stands still
  const isSamePage = useIsSamePage(heading);

  // Only a title that is too long for a phone puts the actions below it
  return (
    <header className="space-y-3">
      {back ? (
        <FadeIn kind="heading" isStill={isSamePage}>
          <BackLink {...back} />
        </FadeIn>
      ) : null}
      <div
        className={cn(
          "flex min-h-10 items-center justify-between gap-x-4 gap-y-3 lg:flex-nowrap",
          oneSmallAction ? "max-sm:items-start sm:flex-wrap" : "flex-wrap",
        )}
      >
        <FadeIn kind="heading" isStill={isSamePage} className={cn("flex min-w-0 items-center", oneSmallAction && "max-sm:min-h-10")}>
          <h1 className="page-title">{heading}</h1>
        </FadeIn>
        {actions ? (
          <FadeIn
            kind="heading"
            isStill={isSamePage}
            className={cn("flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end", oneSmallAction && "max-sm:shrink-0")}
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
      {tabs}
    </header>
  );
}
