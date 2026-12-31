import { BackLink } from "@/components/shared/BackLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { useOrganisation } from "@/hooks/organisation/useOrganisation";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { cn } from "@/lib/utils";

// The top card of the page of one record. From top to bottom: what it is, how far it is, and what to do next.
// back: { to, label }. picture: a DetailPicture or PersonAvatar. eyebrow: the small line above the title, such as where it belongs.
// title: a text, or a heading of its own. facts: a line of DetailFact below the title. actions: Edit, Share and More.
// children: how far it is, such as StepsBar or DetailNumbers. nextStep: the last row, which is orange when needsYou
export function DetailHero({ back, picture, eyebrow, title, facts, actions, children, nextStep, needsYou = false }) {
  const { organisation_name } = useOrganisation();
  usePageInfo(typeof title === "string" ? title : null, { siteName: organisation_name });

  // The link back is there already while the record loads
  const isSameBackLink = useIsSamePage(back?.label);

  return (
    <header className="space-y-3">
      {back ? (
        <FadeIn kind="heading" isStill={isSameBackLink}>
          <BackLink {...back} />
        </FadeIn>
      ) : null}
      <FadeIn className="@container raised-card">
        <div className="space-y-5 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-x-4 gap-y-3">
            <DetailHeroTitle picture={picture} eyebrow={eyebrow} title={title} />
            {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
          </div>
          {facts ? <div className="-mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">{facts}</div> : null}
          {children}
        </div>
        {nextStep ? (
          <div className={cn("rounded-b-xl border-t px-4 py-3.5 sm:px-5", needsYou && "border-attention-line bg-attention-soft")}>
            {nextStep}
          </div>
        ) : null}
      </FadeIn>
    </header>
  );
}

// What the record is: the picture, and the title with the small line above it
function DetailHeroTitle({ picture, eyebrow, title }) {
  return (
    <div className="flex min-w-0 items-start gap-4">
      {picture ? <span className="shrink-0 max-sm:hidden">{picture}</span> : null}
      <div className="min-w-0 space-y-1.5">
        {eyebrow ? <p className="text-xs text-muted-foreground wrap-anywhere">{eyebrow}</p> : null}
        {typeof title === "string" ? <h1 className="page-title wrap-anywhere">{title}</h1> : title}
      </div>
    </div>
  );
}
