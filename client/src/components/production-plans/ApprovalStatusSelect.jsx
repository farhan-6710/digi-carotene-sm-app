import { useMemo } from "react";

import {
  PRODUCTION_PLAN_APPROVAL_STATUSES,
  PRODUCTION_PLAN_APPROVAL_STATUS_LABELS,
} from "@/constants/production-plans/approvalStatus";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks an approval status: pending, approved or rejected
export function ApprovalStatusSelect({
  id,
  value,
  onChange,
  disabled = false,
  placeholder = "Select status",
  listTitle = "Select approval status",
}) {
  const options = useMemo(
    () =>
      PRODUCTION_PLAN_APPROVAL_STATUSES.map((status) => ({
        value: status,
        label: PRODUCTION_PLAN_APPROVAL_STATUS_LABELS[status],
      })),
    [],
  );

  return (
    <ComboBox
      id={id}
      value={value}
      onChange={(next) => {
        if (next) {
          onChange(next);
        }
      }}
      options={options}
      disabled={disabled}
      placeholder={placeholder}
      listTitle={listTitle}
      mode="value"
    />
  );
}
