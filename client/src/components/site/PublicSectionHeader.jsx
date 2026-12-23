import { PublicSectionBadge } from "@/components/site/PublicSectionBadge";

// The badge, title and text above a section of the public website
export function PublicSectionHeader({
  badge,
  badgeVariant = "primary",
  title,
  description,
}) {
  return (
    <div className="max-w-2xl space-y-4 text-left">
      <PublicSectionBadge label={badge} variant={badgeVariant} />
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      <p className="text-base leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
