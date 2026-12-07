import { CONVERT_NO_OWNER } from "@/features/crm/constants/leadConvert";
import type { LeadConvertMemberSelectProps } from "@/features/crm/types/dialogComponents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Team member picker with a "none" choice. */
export function LeadConvertMemberSelect({
  value,
  onChange,
  ariaLabel,
  noneLabel,
  memberOptions,
  className,
}: LeadConvertMemberSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={className} aria-label={ariaLabel}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="z-[90]">
        <SelectItem value={CONVERT_NO_OWNER}>{noneLabel}</SelectItem>
        {memberOptions
          .filter((option) => option.value)
          .map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
      </SelectContent>
    </Select>
  );
}
