import { ShellBrandLink } from "@/shared/components/ShellBrandLink";
import { ShellNavGroup } from "@/shared/components/ShellNavGroup";
import { ShellNavLink } from "@/shared/components/ShellNavLink";
import { ShellQuickActionCard } from "@/shared/components/ShellQuickActionCard";
import { cn } from "@/shared/lib/utils";
import { usePageTransition } from "@/shared/providers/pageTransitionContext";
import type { ShellSidebarContentProps } from "@/shared/types/shell";
import { resolveActiveNavPath } from "@/shared/utils/shellNavActive";
import { routePath } from "@/shared/utils/routePath";

export function ShellSidebarContent({
  config,
  collapsed,
  onNavigate,
}: ShellSidebarContentProps) {
  const { activePath } = usePageTransition();
  const activeNavPath = resolveActiveNavPath(activePath, config.nav);

  return (
    <div className="flex h-full flex-col">
      <ShellBrandLink config={config} collapsed={collapsed} onNavigate={onNavigate} />

      <nav className={cn("min-h-0 flex-1 space-y-1.5 overflow-y-auto", collapsed ? "p-3" : "p-4")}>
        {config.nav.map((item) =>
          item.children && item.children.length > 0 ? (
            <ShellNavGroup
              key={item.to}
              item={item}
              collapsed={collapsed}
              activePath={activePath}
              onNavigate={onNavigate}
            />
          ) : (
            <ShellNavLink
              key={item.to}
              item={item}
              isActive={routePath(item.to) === activeNavPath}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ),
        )}
      </nav>

      {!collapsed && config.quickAction ? (
        <ShellQuickActionCard action={config.quickAction} onNavigate={onNavigate} />
      ) : null}
    </div>
  );
}
