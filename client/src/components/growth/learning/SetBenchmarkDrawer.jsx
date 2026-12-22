import { SetBenchmarkForm } from "@/components/growth/learning/SetBenchmarkForm";
import { kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function SetBenchmarkDrawer({
  open,
  onOpenChange,
  view,
  dailyRows,
  onSave,
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-[480px]"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>Set benchmark</SheetTitle>
          <SheetDescription>
            {view.campaignName} · Primary {kpiLabel(view.kpiConfig.primaryKpi)}
          </SheetDescription>
        </SheetHeader>
        {open ? (
          <SetBenchmarkForm
            key={view.benchmark?.id ?? "new"}
            view={view}
            dailyRows={dailyRows}
            onSave={onSave}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
