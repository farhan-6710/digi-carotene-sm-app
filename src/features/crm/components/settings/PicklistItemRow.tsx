import { useState } from "react";

import { ReorderButtons } from "@/features/crm/components/settings/ReorderButtons";
import { CRM_PICKLIST_CATEGORIES } from "@/features/crm/constants/crmSettings";
import type { PicklistItemRowProps } from "@/features/crm/types/settingsComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Switch } from "@/shared/ui/switch";

/** Inline row: label saves on blur, optional category, on/off switch. */
export function PicklistItemRow(props: PicklistItemRowProps) {
  const { item, isFirst, isLast, disabled, readOnly, onRename, onSetActive, onSetCategory, onMove } = props;
  const [label, setLabel] = useState(item.label);
  const categories = CRM_PICKLIST_CATEGORIES[item.type];

  const saveLabel = () => {
    const next = label.trim();
    if (!next) setLabel(item.label);
    else if (next !== item.label) onRename(next);
  };

  return (
    <li className={cn("flex flex-wrap items-center gap-2 py-2", !item.active && "opacity-60")}>
      {readOnly ? null : (
        <ReorderButtons label={item.label} isFirst={isFirst} isLast={isLast} disabled={disabled} onMove={onMove} />
      )}
      <input
        aria-label={`Label for ${item.key}`}
        value={label}
        onChange={(event) => setLabel(event.target.value)}
        onBlur={saveLabel}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
        disabled={readOnly || disabled}
        className={cn(formFieldClassName, "mt-0 min-w-36 flex-1")}
      />
      {categories ? (
        <Select value={item.category ?? categories[0].value} onValueChange={onSetCategory} disabled={readOnly || disabled}>
          <SelectTrigger className="h-10 w-32 rounded-xl" aria-label={`Type of ${item.label}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      <Switch
        checked={item.active}
        onCheckedChange={onSetActive}
        disabled={readOnly || disabled}
        aria-label={`${item.label} is in use`}
      />
    </li>
  );
}
