import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { statusLabels, statusOptions } from "@/constants/posts/postChoices";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";

// Picks the status of a post in its form
export function PostStatusField({ value, onChange, disabled = false }) {
  return (
    <div className="space-y-2">
      <label htmlFor="post-status" className={FIELD_LABEL_CLASS}>
        Status
      </label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id="post-status" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {statusOptions.map((status) => (
            <SelectItem key={status} value={status}>
              {statusLabels[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
