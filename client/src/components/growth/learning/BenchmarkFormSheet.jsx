import { useIsMutating } from "@tanstack/react-query";

import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { BenchmarkForm } from "@/components/growth/learning/BenchmarkForm";
import { kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

// The side panel to set a benchmark. The form starts fresh every time it opens
export function BenchmarkFormSheet({ open, onOpenChange, view, days, adAccountId, level, itemId }) {
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-[480px]"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>Set benchmark</SheetTitle>
          <SheetDescription>
            {view.name} · Primary {kpiLabel(view.kpiConfig.primary_kpi)}
          </SheetDescription>
        </SheetHeader>
        {open ? (
          <BenchmarkForm
            view={view}
            days={days}
            adAccountId={adAccountId}
            level={level}
            itemId={itemId}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
