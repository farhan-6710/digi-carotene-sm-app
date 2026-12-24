import { BackLink } from "@/components/shared/BackLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";
import { cn } from "@/lib/utils";

// The top of a page: a link back, the one main title, a line of text and the actions. back: { to, label }.
// tabs: the parts of the page. The text stands below them, because it is about the open one.
// oneSmallAction: the actions are only icons on a phone, so they stay beside the first line of a long title
export function PageHeader({ heading, description, back, actions, tabs, oneSmallAction = false }) {
  // With another tab of the same page the title is already there, so it stands still
  const isSamePage = useIsSamePage(heading);

  // The title and the actions are one row, so the tabs never move when another one opens. Only a title that is too long
  // for a phone puts the actions below it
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
        <FadeIn kind="heading" isStill={isSamePage} className={cn("min-w-0", oneSmallAction && "max-sm:flex max-sm:min-h-10 max-sm:items-center")}>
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
      {tabs}
      {description ? (
        <FadeIn as="p" kind="heading" isStill={isSamePage} className="max-w-2xl text-muted-foreground">
          {description}
        </FadeIn>
      ) : null}
    </header>
  );
}
