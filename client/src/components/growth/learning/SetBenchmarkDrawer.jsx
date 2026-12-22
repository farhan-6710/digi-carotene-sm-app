import { SetBenchmarkForm } from "@/components/growth/learning/SetBenchmarkForm";
import { kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

// The side panel to set a benchmark. The form starts fresh every time it opens
export function SetBenchmarkDrawer({ open, onOpenChange, view, days, adAccountId, level, itemId }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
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
          <SetBenchmarkForm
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
