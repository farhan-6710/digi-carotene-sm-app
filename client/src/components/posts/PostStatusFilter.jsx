import { FilterSelect } from "@/components/shared/FilterSelect";
import { POST_STATUS_SELECT_ALL, POST_STATUS_SELECT_LABELS, POST_STATUS_SELECT_OPTIONS } from "@/constants/posts/postStatusSelect";

const OPTIONS = POST_STATUS_SELECT_OPTIONS.map((status) => ({ value: status, label: POST_STATUS_SELECT_LABELS[status] }));

// Shows only the posts of one status, above a list of posts
export function PostStatusFilter({ value, onChange, disabled = false }) {
  return (
    <FilterSelect
      label="Status"
      value={value}
      onChange={onChange}
      options={OPTIONS}
      isActive={value !== POST_STATUS_SELECT_ALL}
      disabled={disabled}
    />
  );
}
