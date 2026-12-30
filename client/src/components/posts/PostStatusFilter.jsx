import { FilterSelect } from "@/components/shared/FilterSelect";
import { statusLabels, statusOptions } from "@/constants/posts/postsManagement";
import { ALL_POST_STATUSES } from "@/constants/posts/postStatusFilter";

const OPTIONS = [
  { value: ALL_POST_STATUSES, label: "All posts" },
  ...statusOptions.map((status) => ({ value: status, label: statusLabels[status] })),
];

// Shows only the posts of one status, above a list of posts
export function PostStatusFilter({ value, onChange }) {
  return (
    <FilterSelect
      label="Status"
      value={value}
      onChange={onChange}
      options={OPTIONS}
      isActive={value !== ALL_POST_STATUSES}
    />
  );
}
