import { MultiSelect } from "@/components/shared/MultiSelect";
import { SOCIAL_PLATFORMS } from "@/constants/posts/postsManagement";

// Picks the social networks of a post
export function SocialsSelect({ value, onChange, disabled = false }) {
  const chosen = value ?? [];

  // An old post can have a platform that is no longer in the list. It is shown too, so it can be taken off
  const platforms = [...new Set([...SOCIAL_PLATFORMS, ...chosen])];

  return (
    <MultiSelect
      id="post-platforms"
      label="Platforms"
      placeholder="Select platforms"
      value={chosen}
      onChange={onChange}
      options={platforms.map((platform) => ({ value: platform, label: platform }))}
      disabled={disabled}
    />
  );
}
