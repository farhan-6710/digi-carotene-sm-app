import { useMemo } from "react";

import {
  POST_STATUS_SELECT_LABELS,
  POST_STATUS_SELECT_OPTIONS,
} from "@/features/posts-management/constants/postStatusSelect";
import { ComboBox } from "@/shared/components/ComboBox";

export function PostStatusSelect({
  value,
  onChange,
  disabled = false,
}) {
  const options = useMemo(
    () =>
      POST_STATUS_SELECT_OPTIONS.map((filter) => ({
        value: filter,
        label: POST_STATUS_SELECT_LABELS[filter],
      })),
    [],
  );

  return (
    <div className="w-full min-w-0 sm:w-44">
      <ComboBox
        value={value}
        onChange={(next) => {
          if (next) {
            onChange(next);
          }
        }}
        options={options}
        disabled={disabled}
        placeholder="All posts"
        listTitle="Filter posts"
        mode="value"
      />
    </div>
  );
}
