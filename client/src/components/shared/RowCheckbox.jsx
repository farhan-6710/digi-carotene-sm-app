import { stopRowClick } from "@/utils/shared/stopRowClick";
import { Checkbox } from "@/components/ui/checkbox";

export function RowCheckbox({
  checked,
  onCheckedChange,
  ariaLabel,
  disabled = false,
}) {
  return (
    <div
      className="flex items-center justify-start"
      onClick={stopRowClick}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <Checkbox
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onCheckedChange={() => onCheckedChange()}
      />
    </div>
  );
}
