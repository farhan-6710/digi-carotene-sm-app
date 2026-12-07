import { LearningFormField } from "@/features/growth-and-analytics/components/learning/LearningFormField";
import {
  CHANGE_CATEGORIES,
  CHANGE_CATEGORY_LABEL,
} from "@/features/growth-and-analytics/constants/learning/campaignChanges";
import type { ChangeCategoryFieldProps } from "@/features/growth-and-analytics/types/learningComponents";
import type { CampaignChangeCategory } from "@/features/growth-and-analytics/types/campaignChanges";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

/** Category select used by the explain-change and log-planned-change drawers. */
export function ChangeCategoryField({ id, value, onChange }: ChangeCategoryFieldProps) {
  return (
    <LearningFormField label="Category" htmlFor={id}>
      <Select
        value={value}
        onValueChange={(next) =>
          onChange(next as CampaignChangeCategory)
        }
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Select category" />
        </SelectTrigger>
        <SelectContent>
          {CHANGE_CATEGORIES.map((key) => (
            <SelectItem key={key} value={key}>
              {CHANGE_CATEGORY_LABEL[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </LearningFormField>
  );
}
