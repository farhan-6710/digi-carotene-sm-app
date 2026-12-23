import { BackLink } from "@/components/shared/BackLink";
import { cn } from "@/lib/utils";

// The top of a page: a link back, the one main title, a line of text and the actions. back: { to, label }.
// tabs: the parts of the page. The text stands below them, because it is about the open one.
// oneSmallAction: the action is only an icon on a phone, so it stays beside a long title
export function PageHeader({ heading, description, back, actions, tabs, oneSmallAction = false }) {
  // The title and the actions are one row, so the tabs never move when another one opens. Only a title that is too long
  // for a phone puts the actions below it
  return (
    <header className="space-y-3">
      {back ? <BackLink {...back} /> : null}
      <div
        className={cn(
          "flex min-h-10 items-center justify-between gap-x-4 gap-y-3 lg:flex-nowrap",
          !oneSmallAction && "flex-wrap",
        )}
      >
        <h1 className="page-title min-w-0">{heading}</h1>
        {actions ? <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">{actions}</div> : null}
      </div>
      {tabs}
      {description ? <p className="max-w-2xl text-muted-foreground">{description}</p> : null}
    </header>
  );
}
