import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { TEAM_TODO_STATUS_OPTIONS } from "@/constants/dashboard/teamTodoStatuses";
import { ComboBox } from "@/components/shared/ComboBox";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

export function TeamTodoDialogFields({ values, onFieldChange, disabled }) {
  return (
      <div className="space-y-4 py-2">
        <label className="block text-xs font-semibold text-muted-foreground">
          Title
          <input
            type="text"
            value={values.title}
            onChange={(event) => onFieldChange("title", event.target.value)}
            disabled={disabled}
            className={cn(formFieldClassName, "mt-2")}
          />
        </label>
        <label className="block text-xs font-semibold text-muted-foreground">
          Description
          <textarea
            value={values.description}
            onChange={(event) =>
              onFieldChange("description", event.target.value)
            }
            disabled={disabled}
            className={cn(formFieldClassName, "mt-2 min-h-20 resize-none")}
          />
        </label>
        <PostDateTimePicker
          label="ETA"
          value={values.eta}
          onChange={(eta) => onFieldChange("eta", eta)}
          required
          disabled={disabled}
        />
        <label className="block text-xs font-semibold text-muted-foreground">
          Status
          <div className="mt-2">
            <ComboBox
              value={values.status}
              onChange={(next) => {
                if (next) onFieldChange("status", next);
              }}
              options={TEAM_TODO_STATUS_OPTIONS}
              disabled={disabled}
              placeholder="Select status"
              listTitle="Select status"
              mode="value"
            />
          </div>
        </label>
      </div>
  );
}
