import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { ShellNavBadge } from "@/shared/components/ShellNavBadge";
import { ShellNavLink } from "@/shared/components/ShellNavLink";
import { TransitionLink } from "@/shared/components/TransitionLink";
import { shellNavIcons } from "@/shared/constants/shellNavIcons";
import { cn } from "@/shared/lib/utils";
import type { ShellNavGroupProps } from "@/shared/types/shell";
import { resolveActiveNavPath } from "@/shared/utils/shellNavActive";
import { routePath } from "@/shared/utils/routePath";
import { subLinkClass } from "@/shared/utils/shellNavStyles";

export function ShellNavGroup({
  item,
  collapsed,
  activePath,
  onNavigate,
}: ShellNavGroupProps) {
  const Icon = shellNavIcons[item.icon];
  const children = item.children ?? [];
  const activeChildPath = resolveActiveNavPath(activePath, children);
  const groupActive = activeChildPath !== null;
  const [manualOpen, setManualOpen] = useState<boolean | null>(null);
  const open = manualOpen ?? groupActive;

  if (collapsed) {
    return (
      <ShellNavLink
        item={item}
        isActive={groupActive}
        collapsed
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="space-y-0.5">
      <button
        type="button"
        onClick={() => setManualOpen(!open)}
        aria-expanded={open}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition",
          open || groupActive
            ? "text-sidebar-foreground"
            : "text-sidebar-foreground/75 hover:bg-secondary hover:text-secondary-foreground",
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        <ShellNavBadge count={item.badge} />
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div className="relative ml-4 space-y-0.5 border-l border-sidebar-border/70 py-0.5 pl-3">
          {children.map((child) => {
            const childActive = routePath(child.to) === activeChildPath;

            return (
              <TransitionLink
                key={child.to}
                to={child.to}
                onClick={onNavigate}
                className={subLinkClass(childActive)}
              >
                <span className="min-w-0 flex-1 truncate">{child.label}</span>
                <ShellNavBadge count={child.badge} />
              </TransitionLink>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
