import type { ProfileCardHeaderProps } from "@/shared/types/navigation";

/** Top of a detail page's profile card: eyebrow, title, extras on the left; actions on the right. */
export function ProfileCardHeader({ eyebrow, title, children, actions }: ProfileCardHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
      <div className="min-w-0 space-y-1">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{eyebrow}</p>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {children}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-1.5">{actions}</div> : null}
    </div>
  );
}
