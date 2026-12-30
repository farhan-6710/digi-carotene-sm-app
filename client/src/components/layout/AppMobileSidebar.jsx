import { AppSidebarContent } from "@/components/layout/AppSidebarContent";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

// The sidebar on a phone, opened with "Menu" in the bar at the bottom
export function AppMobileSidebar({ open, onOpenChange, ...content }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" aria-describedby={undefined} className="w-80 max-w-[85vw] bg-card">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <AppSidebarContent {...content} isCollapsed={false} onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}
