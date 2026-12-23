import { useMemo } from "react";

import {
  POST_TYPES,
  postTypeLabels,
} from "@/constants/posts/postsManagement";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks the type of a post, such as reel or carousel
export function PostTypeSelect({
  id,
  value,
  onChange,
  disabled = false,
}) {
  const options = useMemo(
    () => POST_TYPES.map((type) => ({ value: type, label: postTypeLabels[type] })),
    [],
  );

  return (
    <ComboBox
      id={id}
      value={value}
      onChange={(next) => onChange(next)}
      options={options}
      disabled={disabled}
      placeholder="Select a post type"
      listTitle="Select post type"
      mode="value"
    />
  );
}
