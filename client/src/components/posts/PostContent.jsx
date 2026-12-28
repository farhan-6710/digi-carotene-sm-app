import { FadeIn } from "@/components/shared/FadeIn";
import { SectionCard } from "@/components/shared/SectionCard";
import { cn } from "@/lib/utils";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// What the post needs: the script first and largest, then the idea and the notes, then the short facts side by side.
// What is empty is left out. content: from buildPostContentView, null when the post has none
export function PostContent({ content }) {
  const hasText = ([, text]) => text?.trim();
  const texts = [
    ["Script", content?.script],
    ["Context", content?.contextDescription],
    ["Shoot notes", content?.shootNotes],
  ].filter(hasText);
  const facts = [
    ["Content pillar", content?.contentPillar],
    ["Shoot date", content?.shootDate ? toDayAndTimeText(content.shootDate) : null],
    ["Reference link", content?.referenceLink],
  ].filter(hasText);

  if (texts.length + facts.length === 0) {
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
        {texts.map(([label, text]) => (
          <div key={label} className="pb-2">
            <h3 className="text-xs text-muted-foreground">{label}</h3>
            <p
              className={cn(
                "mt-1 max-w-prose leading-relaxed whitespace-pre-wrap wrap-anywhere",
                label === "Script" && "text-base",
              )}
            >
              {text.trim()}
            </p>
          </div>
        ))}
        {facts.length > 0 ? (
          <dl className={cn("grid gap-x-6 gap-y-3 sm:grid-cols-3", texts.length > 0 && "border-t pt-4")}>
            {facts.map(([label, text]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 wrap-anywhere">
                  {label === "Reference link" ? (
                    <a href={toExternalUrl(text)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      {text.trim()}
                    </a>
                  ) : (
                    text.trim()
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </SectionCard>
    </FadeIn>
  );
}
