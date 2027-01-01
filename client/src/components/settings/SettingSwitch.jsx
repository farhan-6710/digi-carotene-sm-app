import { useId } from "react";

import { Switch } from "@/components/ui/switch";

// One setting: its name, what it does and the switch. A click on the text works too
export function SettingSwitch({ label, description, checked, disabled = false, onCheckedChange }) {
  const id = useId();

  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
        <span className="block font-semibold">{label}</span>
        <span id={`${id}-help`} className="block text-xs text-muted-foreground">
          {description}
        </span>
      </label>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        aria-label={label}
        aria-describedby={`${id}-help`}
      />
    </div>
  );
}
