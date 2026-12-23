import { SidebarLogo } from "@/components/layout/SidebarLogo";
import { SidebarGroup } from "@/components/layout/SidebarGroup";
import { SidebarLink } from "@/components/layout/SidebarLink";
import { SidebarQuickAction } from "@/components/layout/SidebarQuickAction";
import { cn } from "@/lib/utils";
import { usePageTransition } from "@/providers/pageTransitionContext";
import { resolveActiveNavPath } from "@/utils/layout/sidebarActiveLink";
import { routePath } from "@/utils/layout/routePath";

// Everything in the sidebar: logo, links and the card at the bottom
export function SidebarContent({
  config,
  collapsed,
  onNavigate,
}) {
  const { activePath } = usePageTransition();
  const activeNavPath = resolveActiveNavPath(activePath, config.nav);

  return (
    <div className="flex h-full flex-col">
      <SidebarLogo config={config} collapsed={collapsed} onNavigate={onNavigate} />

      <nav className={cn("min-h-0 flex-1 space-y-1.5 overflow-y-auto", collapsed ? "p-3" : "p-4")}>
        {config.nav.map((item) =>
          item.children && item.children.length > 0 ? (
            <SidebarGroup
              key={item.to}
              item={item}
              collapsed={collapsed}
              activePath={activePath}
              onNavigate={onNavigate}
            />
          ) : (
            <SidebarLink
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
        <SidebarQuickAction action={config.quickAction} onNavigate={onNavigate} />
      ) : null}
    </div>
  );
}
