import { motion } from "framer-motion";

import { ShellSidebarContent } from "@/shared/components/ShellSidebarContent";
import { SHELL_SIDEBAR_MOTION } from "@/shared/constants/pageMotion";
import { cn } from "@/shared/lib/utils";
import type { ShellMobileNavSheetProps, ShellSidebarProps } from "@/shared/types/shell";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/shared/ui/sheet";
import { TooltipProvider } from "@/shared/ui/tooltip";

const MotionAside = motion.aside;

export function ShellSidebar({ config, collapsed }: ShellSidebarProps) {
  return (
    <TooltipProvider>
      <MotionAside
        {...SHELL_SIDEBAR_MOTION}
        className={cn(
          // Width 0 below md (not display:none) so flex content can fill the viewport.
          "min-h-0 w-0 shrink-0 overflow-hidden border-0 bg-sidebar text-sidebar-foreground",
          "transition-[width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
          "md:border-r md:border-sidebar-border/80",
          collapsed ? "md:w-20" : "md:w-64",
        )}
      >
        <div className="hidden h-full md:block">
          <ShellSidebarContent config={config} collapsed={collapsed} />
        </div>
      </MotionAside>
    </TooltipProvider>
  );
}

export function ShellMobileNavSheet({
  config,
  open,
  onOpenChange,
  sheetDescription,
}: ShellMobileNavSheetProps) {
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-64 max-w-[85vw] gap-0 border-sidebar-border/80 bg-sidebar p-0 text-sidebar-foreground sm:max-w-xs"
      >
        <SheetTitle className="sr-only">Navigation menu</SheetTitle>
        <SheetDescription className="sr-only">
          {sheetDescription}
        </SheetDescription>
        <TooltipProvider>
          <ShellSidebarContent
            config={config}
            collapsed={false}
            onNavigate={close}
          />
        </TooltipProvider>
      </SheetContent>
    </Sheet>
  );
}
