import { Plus } from "lucide-react";

import {
  CHANGE_CATEGORIES,
  CHANGE_CATEGORY_LABEL,
  CHANGE_RANGE_OPTIONS,
  CHANGE_VERIFICATION_LABEL,
  CHANGE_VERIFICATION_STATUSES,
} from "@/features/growth-and-analytics/constants/learning/campaignChanges";
import type { CampaignChangesFiltersProps } from "@/features/growth-and-analytics/types/learningComponents";
import { countActiveChangeFilters } from "@/features/growth-and-analytics/utils/learning/campaignChangeFormat";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { Button } from "@/shared/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

export function CampaignChangesFilters({
  range,
  category,
  status,
  madeBy,
  onRangeChange,
  onCategoryChange,
  onStatusChange,
  onMadeByChange,
  onLogPlanned,
}: CampaignChangesFiltersProps) {
  const activeCount = countActiveChangeFilters({ range, category, status, madeBy });

  return (
    <ListingFiltersChrome
      title="Change filters"
      activeCount={activeCount}
      className="w-full"
      leading={
        <Button
          type="button"
          className="w-full rounded-full sm:w-auto"
          onClick={onLogPlanned}
        >
          <Plus className="size-4" />
          Log planned change
        </Button>
      }
    >
      <Select value={range} onValueChange={onRangeChange}>
        <SelectTrigger
          size="sm"
          className="min-w-36 w-full rounded-full md:w-auto"
          aria-label="Date range"
        >
          <SelectValue placeholder="Date range" />
        </SelectTrigger>
        <SelectContent>
          {CHANGE_RANGE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={category} onValueChange={onCategoryChange}>
        <SelectTrigger
          size="sm"
          className="min-w-40 w-full rounded-full md:w-auto"
          aria-label="Category"
        >
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Category: All</SelectItem>
          {CHANGE_CATEGORIES.map((key) => (
            <SelectItem key={key} value={key}>
              {CHANGE_CATEGORY_LABEL[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={status} onValueChange={onStatusChange}>
        <SelectTrigger
          size="sm"
          className="min-w-40 w-full rounded-full md:w-auto"
          aria-label="Status"
        >
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Status: All</SelectItem>
          {CHANGE_VERIFICATION_STATUSES.map((key) => (
            <SelectItem key={key} value={key}>
              {CHANGE_VERIFICATION_LABEL[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={madeBy} onValueChange={onMadeByChange}>
        <SelectTrigger
          size="sm"
          className="min-w-36 w-full rounded-full md:w-auto"
          aria-label="Made by"
        >
          <SelectValue placeholder="Made by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Made by: All</SelectItem>
          <SelectItem value="ravi">Ravi K.</SelectItem>
          <SelectItem value="priya">Priya S.</SelectItem>
        </SelectContent>
      </Select>
    </ListingFiltersChrome>
  );
}
