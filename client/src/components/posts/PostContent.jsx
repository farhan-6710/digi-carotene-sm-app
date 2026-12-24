import { FadeIn } from "@/components/shared/FadeIn";
import { cn } from "@/lib/utils";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// What the post needs: the script first and largest, then the idea and the notes, then the short facts side by side.
// What is empty is left out. content: from buildPostContentView, null when the post has none
export function PostContent({ content }) {
  const hasText = ([, text]) => text?.trim();
  const texts = content
    ? [
        ["Script", content.script],
        ["Idea", content.contextDescription],
        ["Shoot notes", content.shootNotes],
      ].filter(hasText)
    : [];
  const facts = content
    ? [
        ["Content pillar", content.contentPillar],
        ["Shoot date", content.shootDate ? toDayAndTimeText(content.shootDate) : null],
        ["Reference", content.referenceLink],
      ].filter(hasText)
    : [];

  return (
    <FadeIn as="section" className="raised-card">
      <h2 className="px-4 pt-4 section-title sm:px-5">What to make</h2>
      {texts.length + facts.length === 0 ? (
        <p className="px-4 pt-2 pb-5 text-muted-foreground sm:px-5">
          No script or notes. A post that comes from a production plan shows them here.
        </p>
      ) : null}
      {texts.map(([label, text]) => (
        <div key={label} className="px-4 py-3 last:pb-5 sm:px-5">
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
        <dl className="mt-2 grid gap-x-6 gap-y-3 border-t px-4 py-4 sm:grid-cols-3 sm:px-5">
          {facts.map(([label, text]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 wrap-anywhere">
                {label === "Reference" ? (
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
    </FadeIn>
  );
}
