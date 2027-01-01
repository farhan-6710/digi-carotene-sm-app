import { AppSidebarContent } from "@/components/layout/AppSidebarContent";
import { cn } from "@/lib/utils";

// The sidebar on a computer. Collapsed, it shows only the icons. They stay in their place while it opens and closes
export function AppSidebar({ isCollapsed, ...content }) {
  return (
    <aside
      className={cn(
        "hidden shrink-0 overflow-hidden border-r bg-card transition-[width] duration-500 ease-smooth md:block",
        isCollapsed ? "w-17" : "w-64",
      )}
    >
      <AppSidebarContent {...content} isCollapsed={isCollapsed} />
    </aside>
  );
}
