import { ComboBox } from "@/components/shared/ComboBox";
import { DEV_PROJECT_STATUSES, DEV_PROJECT_STATUS_OPTIONS } from "@/constants/projects/devProjectStatus";

// The status of a development project: active, inactive or completed
export function DevProjectStatusField({ value, onFieldChange, disabled }) {
  return (
    <label className="block text-xs font-semibold text-muted-foreground">
      Status
      <div className="mt-2">
        <ComboBox
          value={value}
          onChange={(status) => {
            // The box is empty after a click on the chosen status: keep the last one
            if (DEV_PROJECT_STATUSES.includes(status)) onFieldChange("status", status);
          }}
          options={DEV_PROJECT_STATUS_OPTIONS}
          disabled={disabled}
          placeholder="Select status"
          listTitle="Project status"
          mode="value"
        />
      </div>
    </label>
  );
}
