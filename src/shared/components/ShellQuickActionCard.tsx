import { TransitionLink } from "@/shared/components/TransitionLink";
import type { ShellQuickActionCardProps } from "@/shared/types/shell";

export function ShellQuickActionCard({ action, onNavigate }: ShellQuickActionCardProps) {
  return (
    <div className="p-4">
      <div className="rounded-2xl border border-border bg-muted/40 p-4 shadow-xs">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {action.title}
        </div>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {action.description}
        </p>
        <TransitionLink
          to={action.buttonTo}
          onClick={onNavigate}
          className="mt-4 inline-flex w-full items-center justify-center truncate rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-xs transition hover:opacity-95"
        >
          {action.buttonLabel}
        </TransitionLink>
      </div>
    </div>
  );
}
