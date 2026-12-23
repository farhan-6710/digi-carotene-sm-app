import { FadeIn } from "@/components/shared/FadeIn";

// A filled icon with a short title and text, on the public website
export function IconText({ icon: Icon, title, text }) {
  return (
    <FadeIn className="flex gap-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg raised-icon [--face:var(--primary)] text-primary-foreground">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <h3 className="section-title">{title}</h3>
        <p className="leading-relaxed max-sm:text-pretty text-muted-foreground">{text}</p>
      </div>
    </FadeIn>
  );
}
