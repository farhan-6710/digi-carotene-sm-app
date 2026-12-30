import { ComboBox } from "@/components/shared/ComboBox";
import { POST_TYPES, postTypeLabels } from "@/constants/posts/postsManagement";

const OPTIONS = POST_TYPES.map((type) => ({ value: type, label: postTypeLabels[type] }));

// Picks the type of a post, such as reel or carousel
export function PostTypeSelect({ id, value, onChange, disabled = false }) {
  return (
    <ComboBox
      id={id}
      value={value}
      onChange={onChange}
      options={OPTIONS}
      disabled={disabled}
      placeholder="Select a post type"
      listTitle="Select post type"
      mode="value"
    />
  );
}
