import { SidebarContent } from "@/components/layout/SidebarContent";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// The sidebar on a computer. Collapsed, it shows only the icons
export function Sidebar({ isCollapsed, ...content }) {
  return (
    <TooltipProvider>
      <aside
        className={cn(
          "hidden shrink-0 overflow-hidden border-r bg-card transition-[width] duration-200 md:block",
          isCollapsed ? "w-16" : "w-60",
        )}
      >
        <SidebarContent {...content} isCollapsed={isCollapsed} />
      </aside>
    </TooltipProvider>
  );
}

// The same links on a phone, opened with "Menu" in the bar at the bottom
export function MobileSidebar({ open, onOpenChange, ...content }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" aria-describedby={undefined} className="w-72 max-w-[85vw] bg-card">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SidebarContent {...content} isCollapsed={false} onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}
