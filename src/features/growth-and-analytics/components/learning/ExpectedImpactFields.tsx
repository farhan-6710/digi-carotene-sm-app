import { LearningFormField } from "@/features/growth-and-analytics/components/learning/LearningFormField";
import type { ExpectedImpactFieldsProps } from "@/features/growth-and-analytics/types/learningComponents";
import { Input } from "@/shared/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

/** KPI, direction, size and timeframe the change is expected to move. */
export function ExpectedImpactFields({
  kpi,
  onKpiChange,
  direction,
  onDirectionChange,
  byPercent,
  onByPercentChange,
  withinDays,
  onWithinDaysChange,
}: ExpectedImpactFieldsProps) {
  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      <p className="text-sm font-medium text-foreground">
        Expected impact
      </p>
      <div className="grid grid-cols-2 gap-3">
        <LearningFormField label="KPI" htmlFor="explain-kpi">
        <Input
          id="explain-kpi"
          value={kpi}
          onChange={(event) => onKpiChange(event.target.value)}
        />
        </LearningFormField>
        <LearningFormField label="Direction" htmlFor="explain-direction">
        <Select value={direction} onValueChange={onDirectionChange}>
          <SelectTrigger id="explain-direction" className="w-full">
            <SelectValue placeholder="Direction" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Up">Up</SelectItem>
            <SelectItem value="Down">Down</SelectItem>
          </SelectContent>
        </Select>
        </LearningFormField>
        <LearningFormField label="By %" htmlFor="explain-by">
        <Input
          id="explain-by"
          value={byPercent}
          onChange={(event) => onByPercentChange(event.target.value)}
        />
        </LearningFormField>
        <LearningFormField label="Within days" htmlFor="explain-within">
        <Input
          id="explain-within"
          value={withinDays}
          onChange={(event) => onWithinDaysChange(event.target.value)}
        />
        </LearningFormField>
      </div>
    </div>
  );
}
