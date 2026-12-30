import { FadeIn } from "@/components/shared/FadeIn";
import { SectionCard } from "@/components/shared/SectionCard";
import { cn } from "@/lib/utils";
import { toDayAndTimeText } from "@/utils/posts/postText";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// What the post needs: the script first and largest, then the idea and the notes, then the short facts side by side.
// What is empty is left out. A post that comes from a production plan shows the content of the plan
export function PostContent({ post }) {
  const content = post.plan_content ?? post;
  const script = content.script?.trim();
  const context = content.context_description?.trim();
  const shootNotes = content.shoot_notes?.trim();
  const pillar = content.content_pillar?.trim();
  const shootDate = content.shoot_date;
  const link = content.reference_link?.trim();

  const hasTexts = Boolean(script || context || shootNotes);
  const hasFacts = Boolean(pillar || shootDate || link);

  if (!hasTexts && !hasFacts) {
    return (
      <FadeIn>
        <SectionCard
          title="Content"
          description="No script or notes. A post that comes from a production plan shows them here."
        />
      </FadeIn>
    );
  }

  return (
    <FadeIn>
      <SectionCard title="Content">
        {script ? <ContentText label="Script" text={script} className="text-base" /> : null}
        {context ? <ContentText label="Context" text={context} /> : null}
        {shootNotes ? <ContentText label="Shoot notes" text={shootNotes} /> : null}
        {hasFacts ? (
          <dl className={cn("grid gap-x-6 gap-y-3 sm:grid-cols-3", hasTexts && "border-t pt-4")}>
            {pillar ? <ContentFact label="Content pillar">{pillar}</ContentFact> : null}
            {shootDate ? <ContentFact label="Shoot date">{toDayAndTimeText(shootDate)}</ContentFact> : null}
            {link ? (
              <ContentFact label="Reference link">
                <a href={toExternalUrl(link)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {link}
                </a>
              </ContentFact>
            ) : null}
          </dl>
        ) : null}
      </SectionCard>
    </FadeIn>
  );
}

// A long text with its name above it
function ContentText({ label, text, className }) {
  return (
    <div className="pb-2">
      <h3 className="text-xs text-muted-foreground">{label}</h3>
      <p className={cn("mt-1 max-w-prose leading-relaxed whitespace-pre-wrap wrap-anywhere", className)}>{text}</p>
    </div>
  );
}

// A short fact with its name above it
function ContentFact({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 wrap-anywhere">{children}</dd>
    </div>
  );
}
