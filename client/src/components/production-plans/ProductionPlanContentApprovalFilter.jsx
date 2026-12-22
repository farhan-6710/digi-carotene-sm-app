import { useMemo } from "react";

import {
  CONTENT_APPROVAL_FILTERS,
  CONTENT_APPROVAL_FILTER_LABELS,
} from "@/constants/production-plans/contentApprovalFilters";
import { ComboBox } from "@/components/shared/ComboBox";

// Shows the contents of a plan with one approval status, or all
export function ProductionPlanContentApprovalFilter({
  value,
  onChange,
  disabled = false,
}) {
  const options = useMemo(
    () =>
      CONTENT_APPROVAL_FILTERS.map((filter) => ({
        value: filter,
        label: CONTENT_APPROVAL_FILTER_LABELS[filter],
      })),
    [],
  );

  return (
    <div className="w-full sm:w-[260px]">
      <ComboBox
        value={value}
        onChange={(next) => {
          if (next) {
            onChange(next);
          }
        }}
        options={options}
        disabled={disabled}
        placeholder="Filter by approval"
        listTitle="Filter by approval"
        mode="value"
      />
    </div>
  );
}
