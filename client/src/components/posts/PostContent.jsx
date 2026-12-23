import { FadeIn } from "@/components/shared/FadeIn";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// One part of the content: its name and the text, with the line breaks as they were typed
function ContentPart({ label, children }) {
  return (
    <div className="space-y-1 px-4 py-4 sm:px-5">
      <h3 className="text-xs text-muted-foreground">{label}</h3>
      <div className="max-w-prose leading-relaxed whitespace-pre-wrap wrap-anywhere">{children}</div>
    </div>
  );
}

// What the post needs: the script first, then the idea, the reference and the shoot. What is empty is left out.
// content: from buildPostContentView, null when the post has none
export function PostContent({ content }) {
  const texts = content
    ? [
        ["Script", content.script],
        ["Idea", content.contextDescription],
        ["Content pillar", content.contentPillar],
        ["Reference", content.referenceLink],
        ["Shoot date", content.shootDate ? toDayAndTimeText(content.shootDate) : null],
        ["Shoot notes", content.shootNotes],
      ].filter(([, text]) => text?.trim())
    : [];

  return (
    <FadeIn as="section" className="raised-card">
      <h2 className="border-b px-4 py-4 section-title sm:px-5">What to make</h2>
      {texts.length === 0 ? (
        <p className="px-4 py-6 text-muted-foreground sm:px-5">
          No script or notes. A post that comes from a production plan shows them here.
        </p>
      ) : (
        <div className="divide-y">
          {texts.map(([label, text]) => (
            <ContentPart key={label} label={label}>
              {label === "Reference" ? (
                <a href={toExternalUrl(text)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {text.trim()}
                </a>
              ) : (
                text.trim()
              )}
            </ContentPart>
          ))}
        </div>
      )}
    </FadeIn>
  );
}
