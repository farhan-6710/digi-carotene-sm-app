import { useId } from "react";

import { MultiSelect } from "@/components/shared/MultiSelect";
import { SOCIAL_PLATFORMS } from "@/constants/posts/postsManagement";

// Picks the social networks of a post
export function SocialsSelect({ value, onChange, disabled = false }) {
  // A production plan shows this field once for each content, so every one needs its own id
  const id = useId();
  const chosen = value ?? [];

  // An old post can have a platform that is no longer in the list. It is shown too, so it can be taken off
  const platforms = [...new Set([...SOCIAL_PLATFORMS, ...chosen])];

  return (
    <MultiSelect
      id={id}
      label="Platforms"
      placeholder="Select platforms"
      value={chosen}
      onChange={onChange}
      options={platforms.map((platform) => ({ value: platform, label: platform }))}
      disabled={disabled}
    />
  );
}
