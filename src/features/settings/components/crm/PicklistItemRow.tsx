import { useState } from "react";

import { ReorderButtons } from "@/features/settings/components/crm/ReorderButtons";
import type { PicklistItemRowProps } from "@/features/settings/types/components";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function PicklistItemRow({
  item,
  isFirst,
  isLast,
  disabled,
  readOnly,
  onRename,
  onSetActive,
  onMove,
}: PicklistItemRowProps) {
  const [label, setLabel] = useState(item.label);
  const isRenamed = label.trim() !== item.label && label.trim().length > 0;

  return (
    <li className={cn("flex flex-wrap items-center gap-2 py-2", !item.active && "opacity-60")}>
      {readOnly ? null : (
        <ReorderButtons
          label={item.label}
          isFirst={isFirst}
          isLast={isLast}
          disabled={disabled}
          onMove={onMove}
        />
      )}
      <label className="min-w-36 flex-1">
        <span className="sr-only">Label for {item.key}</span>
        <input
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          disabled={readOnly || disabled}
          className={cn(formFieldClassName, "mt-0")}
        />
      </label>
      <code className="hidden text-xs text-muted-foreground md:inline">{item.key}</code>
      {!item.active ? (
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          Inactive
        </span>
      ) : null}
      {readOnly ? null : (
        <div className="flex gap-2">
          {isRenamed ? (
            <Button type="button" size="sm" disabled={disabled} onClick={() => onRename(label)}>
              Save
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() => onSetActive(!item.active)}
          >
            {item.active ? "Deactivate" : "Reactivate"}
          </Button>
        </div>
      )}
    </li>
  );
}
