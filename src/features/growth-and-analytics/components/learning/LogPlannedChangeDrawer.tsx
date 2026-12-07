import { useState } from "react";

import { ChangeCategoryField } from "@/features/growth-and-analytics/components/learning/ChangeCategoryField";
import { ChangeDrawerFooter } from "@/features/growth-and-analytics/components/learning/ChangeDrawerFooter";
import { LearningFormField } from "@/features/growth-and-analytics/components/learning/LearningFormField";
import { CHANGE_TEXTAREA_CLASS } from "@/features/growth-and-analytics/constants/learning/campaignChanges";
import type { CampaignChangeCategory } from "@/features/growth-and-analytics/types/campaignChanges";
import type { LogPlannedChangeDrawerProps } from "@/features/growth-and-analytics/types/learningComponents";
import { Input } from "@/shared/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/ui/sheet";
import { showToast } from "@/shared/utils/showToast";

export function LogPlannedChangeDrawer({
  open,
  onOpenChange,
  campaignName,
}: LogPlannedChangeDrawerProps) {
  const [level, setLevel] = useState("campaign");
  const [changeType, setChangeType] = useState("Daily budget");
  const [newValue, setNewValue] = useState("");
  const [category, setCategory] = useState<CampaignChangeCategory>("budget");
  const [reason, setReason] = useState("");

  function handleSave() {
    if (reason.trim().length < 10) {
      showToast("error", "Reason needs at least 10 characters.");
      return;
    }
    showToast("info", "UI only — planned change will save when logic ships.");
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle>Log a planned change</SheetTitle>
          <SheetDescription>
            {campaignName} · log before editing Meta / Google
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-4">
          <LearningFormField label="Level" htmlFor="plan-level">
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger id="plan-level" className="w-full">
              <SelectValue placeholder="Select level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="campaign">Campaign</SelectItem>
              <SelectItem value="adset">Ad set / Ad group</SelectItem>
              <SelectItem value="ad">Ad</SelectItem>
            </SelectContent>
          </Select>
          </LearningFormField>

          <LearningFormField label="Change type" htmlFor="plan-type">
          <Input
            id="plan-type"
            value={changeType}
            onChange={(event) => setChangeType(event.target.value)}
          />
          </LearningFormField>

          <LearningFormField label="New value" htmlFor="plan-value">
          <Input
            id="plan-value"
            value={newValue}
            onChange={(event) => setNewValue(event.target.value)}
            placeholder="e.g. ₹1,500"
          />
          </LearningFormField>

          <ChangeCategoryField
            id="plan-category"
            value={category}
            onChange={setCategory}
          />

          <LearningFormField label="Reason" htmlFor="plan-reason">
          <textarea
            id="plan-reason"
            className={CHANGE_TEXTAREA_CLASS}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Why you plan to make this change"
          />
          </LearningFormField>
        </div>

        <ChangeDrawerFooter
          onCancel={() => onOpenChange(false)}
          onSave={handleSave}
          saveLabel="Save plan"
        />
      </SheetContent>
    </Sheet>
  );
}
