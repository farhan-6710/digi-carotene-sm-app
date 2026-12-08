import { useMemo } from "react";

import {
  POST_STATUS_SELECT_LABELS,
  POST_STATUS_SELECT_OPTIONS,
  type PostStatusSelectId,
} from "@/features/posts-management/constants/postStatusSelect";
import { ComboBox } from "@/shared/components/ComboBox";

type PostStatusSelectProps = {
  value: PostStatusSelectId;
  onChange: (value: PostStatusSelectId) => void;
  disabled?: boolean;
};

export function PostStatusSelect({
  value,
  onChange,
  disabled = false,
}: PostStatusSelectProps) {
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
            onChange(next as PostStatusSelectId);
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
