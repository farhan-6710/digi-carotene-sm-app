import { useId } from "react";
import { useLocation } from "react-router";

import { AppSidebarFooter } from "@/components/layout/AppSidebarFooter";
import { AppSidebarHeader } from "@/components/layout/AppSidebarHeader";
import { AppSidebarLink } from "@/components/layout/AppSidebarLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { cn } from "@/lib/utils";
import { isLinkOpen } from "@/utils/layout/sidebarLinks";

// Everything in the sidebar: the logo, the links under their headings and the signed-in person. Collapsed, a line takes the place of each heading
export function AppSidebarContent({ homePath, portalName, accountPath, sidebar, isCollapsed, onNavigate }) {
  const { pathname } = useLocation();
  const indicatorId = useId();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <AppSidebarHeader homePath={homePath} portalName={portalName} isCollapsed={isCollapsed} onNavigate={onNavigate} />
      <nav aria-label="Pages" className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-2 [scrollbar-width:none]">
        {sidebar.map(({ heading, links }) => (
          <div key={heading} className="space-y-0.5">
            {heading ? (
              <p className="relative px-3 pt-4 pb-1.5 text-xs whitespace-nowrap text-muted-foreground">
                <span className={cn("transition-opacity duration-300", isCollapsed && "opacity-0")}>{heading}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-2 top-1/2 border-t opacity-0 transition-opacity duration-300",
                    isCollapsed && "opacity-100",
                  )}
                />
              </p>
            ) : null}
            {links.map((link) => (
              <FadeIn key={link.to} kind="sidebar">
                <AppSidebarLink
                  link={link}
                  indicatorId={indicatorId}
                  isOpen={isLinkOpen(link, pathname)}
                  isCollapsed={isCollapsed}
                  onNavigate={onNavigate}
                />
              </FadeIn>
            ))}
          </div>
        ))}
      </nav>
      <AppSidebarFooter accountPath={accountPath} isCollapsed={isCollapsed} onNavigate={onNavigate} />
    </div>
  );
}
