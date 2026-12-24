import { FadeIn } from "@/components/shared/FadeIn";
import { SectionCard } from "@/components/shared/SectionCard";

// The words people see in a Meta ad. Its picture stands in the top card
export function AdCreativeCard({ ad }) {
  const headline = ad.headline?.trim();
  const text = ad.primary_text?.trim();
  if (!headline && !text) return null;

  return (
    <FadeIn>
      <SectionCard title="What people read">
        {headline ? <p className="font-semibold wrap-anywhere">{headline}</p> : null}
        {text ? <p className="max-w-prose leading-relaxed whitespace-pre-line wrap-anywhere">{text}</p> : null}
      </SectionCard>
    </FadeIn>
  );
}
