import { useState } from "react";

import { ChangeCategoryField } from "@/features/growth-and-analytics/components/learning/ChangeCategoryField";
import { ChangeDrawerFooter } from "@/features/growth-and-analytics/components/learning/ChangeDrawerFooter";
import { ExpectedImpactFields } from "@/features/growth-and-analytics/components/learning/ExpectedImpactFields";
import { LearningFormField } from "@/features/growth-and-analytics/components/learning/LearningFormField";
import { CHANGE_TEXTAREA_CLASS } from "@/features/growth-and-analytics/constants/learning/campaignChanges";
import type { CampaignChangeCategory } from "@/features/growth-and-analytics/types/campaignChanges";
import type { ExplainChangeDrawerProps } from "@/features/growth-and-analytics/types/learningComponents";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/ui/sheet";
import { showToast } from "@/shared/utils/showToast";

export function ExplainChangeDrawer({
  open,
  onOpenChange,
  row,
  campaignName,
}: ExplainChangeDrawerProps) {
  const [category, setCategory] = useState<CampaignChangeCategory>("budget");
  const [reason, setReason] = useState("");
  const [kpi, setKpi] = useState("Cost / conv.");
  const [direction, setDirection] = useState("Down");
  const [byPercent, setByPercent] = useState("25");
  const [withinDays, setWithinDays] = useState("14");

  function handleOpenChange(next: boolean) {
    if (next && row) {
      setCategory(row.category);
      setReason(row.reason ?? "");
    }
    onOpenChange(next);
  }

  function handleSave() {
    if (reason.trim().length < 10) {
      showToast("error", "Reason needs at least 10 characters.");
      return;
    }
    showToast("info", "UI only — explain change will save when logic ships.");
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>Explain a change</SheetTitle>
          <SheetDescription>
            {campaignName}
            {row ? ` · ${row.summary}` : ""}
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-4">
          <ChangeCategoryField
            id="explain-category"
            value={category}
            onChange={setCategory}
          />

          <LearningFormField label="Reason" htmlFor="explain-reason">
          <textarea
            id="explain-reason"
            className={CHANGE_TEXTAREA_CLASS}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Why this change was made"
          />
          </LearningFormField>

          <ExpectedImpactFields
            kpi={kpi}
            onKpiChange={setKpi}
            direction={direction}
            onDirectionChange={setDirection}
            byPercent={byPercent}
            onByPercentChange={setByPercent}
            withinDays={withinDays}
            onWithinDaysChange={setWithinDays}
          />
        </div>

        <ChangeDrawerFooter
          onCancel={() => onOpenChange(false)}
          onSave={handleSave}
          saveLabel="Save"
        />
      </SheetContent>
    </Sheet>
  );
}
