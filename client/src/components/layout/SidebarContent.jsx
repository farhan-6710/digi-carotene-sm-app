import { useLocation } from "react-router";

import { SidebarLink } from "@/components/layout/SidebarLink";
import { SidebarLogo } from "@/components/layout/SidebarLogo";
import { cn } from "@/lib/utils";
import { isLinkOpen } from "@/utils/layout/openLink";

// Everything in the sidebar: the logo and the links under their headings. Collapsed, a line stands for each heading
export function SidebarContent({ homePath, portalLabel, sidebar, isCollapsed, onNavigate }) {
  const { pathname } = useLocation();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <SidebarLogo homePath={homePath} portalLabel={portalLabel} isCollapsed={isCollapsed} onNavigate={onNavigate} />
      <nav aria-label="Pages" className="min-h-0 flex-1 overflow-y-auto p-3">
        {sidebar.map(({ heading, links }, index) => (
          <div key={heading} className={cn("space-y-0.5", isCollapsed && index > 0 && "mt-2 border-t pt-2")}>
            {heading ? (
              <p className={isCollapsed ? "sr-only" : "px-3 pt-4 pb-1 text-xs text-muted-foreground"}>{heading}</p>
            ) : null}
            {links.map((link) => (
              <SidebarLink
                key={link.to}
                link={link}
                isOpen={isLinkOpen(link, pathname)}
                isCollapsed={isCollapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}
