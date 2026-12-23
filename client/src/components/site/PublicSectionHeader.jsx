import { FadeIn } from "@/components/shared/FadeIn";

// The title and text above a section of the public website
export function PublicSectionHeader({ title, text }) {
  return (
    <div className="max-w-2xl space-y-3">
      <FadeIn as="h2" className="text-2xl leading-tight font-semibold text-balance sm:text-3xl">
        {title}
      </FadeIn>
      {text ? (
        <FadeIn as="p" className="text-base leading-relaxed text-pretty text-muted-foreground">
          {text}
        </FadeIn>
      ) : null}
    </div>
  );
}
