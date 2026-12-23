import { motion } from "framer-motion";

import { SidebarContent } from "@/components/layout/SidebarContent";
import { SIDEBAR_MOTION } from "@/constants/layout/pageMotion";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";

const MotionAside = motion.aside;

// The sidebar on a computer
export function Sidebar({ config, collapsed }) {
  return (
    <TooltipProvider>
      <MotionAside
        {...SIDEBAR_MOTION}
        className={cn(
          // Width 0 below md (not display:none) so flex content can fill the viewport.
          "min-h-0 w-0 shrink-0 overflow-hidden border-0 bg-sidebar text-sidebar-foreground",
          "transition-[width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
          "md:border-r md:border-border",
          collapsed ? "md:w-20" : "md:w-64",
        )}
      >
        <div className="hidden h-full md:block">
          <SidebarContent config={config} collapsed={collapsed} />
        </div>
      </MotionAside>
    </TooltipProvider>
  );
}

// The same sidebar as a panel, on a phone
export function MobileSidebar({
  config,
  open,
  onOpenChange,
  sheetDescription,
}) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-64 max-w-[85vw] gap-0 border-border bg-sidebar p-0 text-sidebar-foreground sm:max-w-xs"
      >
        <SheetTitle className="sr-only">Navigation menu</SheetTitle>
        <SheetDescription className="sr-only">
          {sheetDescription}
        </SheetDescription>
        <TooltipProvider>
          <SidebarContent
            config={config}
            collapsed={false}
            onNavigate={close}
          />
        </TooltipProvider>
      </SheetContent>
    </Sheet>
  );
}
