import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { SidebarBadge } from "@/components/layout/SidebarBadge";
import { SidebarLink } from "@/components/layout/SidebarLink";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { sidebarIcons } from "@/constants/layout/sidebarIcons";
import { cn } from "@/lib/utils";
import { resolveActiveNavPath } from "@/utils/layout/sidebarActiveLink";
import { routePath } from "@/utils/layout/routePath";
import { subLinkClass } from "@/utils/layout/sidebarLinkStyles";

// A sidebar link with a list of links below it that opens and closes
export function SidebarGroup({
  item,
  collapsed,
  activePath,
  onNavigate,
}) {
  const Icon = sidebarIcons[item.icon];
  const children = item.children ?? [];
  const activeChildPath = resolveActiveNavPath(activePath, children);
  const groupActive = activeChildPath !== null;
  const [manualOpen, setManualOpen] = useState(null);
  const open = manualOpen ?? groupActive;

  if (collapsed) {
    return (
      <SidebarLink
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
        <SidebarBadge count={item.badge} />
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div className="relative ml-4 space-y-0.5 border-l border-border py-0.5 pl-3">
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
                <SidebarBadge count={child.badge} />
              </TransitionLink>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
