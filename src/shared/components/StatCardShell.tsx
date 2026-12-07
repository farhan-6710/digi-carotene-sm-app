import { Link } from "react-router";

import { cn } from "@/shared/lib/utils";
import type { StatCardShellProps } from "@/shared/types/statsCards";

export function StatCardShell({ href, children, glowBg = "primary" }: StatCardShellProps) {
  const className = cn(
    "group relative block h-full rounded-2xl border border-border bg-card p-6 shadow-xs transition",
    glowBg === "primary"
      ? "border-primary/40 bg-glow-bg-primary"
      : "border-accent/40 bg-glow-bg-accent",
  );

  if (href) {
    return (
      <Link to={href} className={className}>
        {children}
      </Link>
    );
  }

  return <div className={className}>{children}</div>;
}
