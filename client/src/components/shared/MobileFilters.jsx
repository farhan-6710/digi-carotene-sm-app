import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

// The Filters button on a phone and the panel it opens. The list changes at once; Close only closes the panel
export function MobileFilters({
  open,
  onOpenChange,
  title = "Filters",
  description = "Narrow this list. Changes apply immediately.",
  children,
  footer,
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="flex max-h-[85vh] w-full flex-col gap-0 p-0 sm:max-w-none"
      >
        <SheetHeader className="border-b border-border pr-12 text-left">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          {children}
        </div>

        <SheetFooter className="border-t border-border sm:flex-row sm:justify-end">
          {footer ?? (
            <Button
              type="button"
              className="rounded-full"
              onClick={() => onOpenChange(false)}
            >
              Done
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
