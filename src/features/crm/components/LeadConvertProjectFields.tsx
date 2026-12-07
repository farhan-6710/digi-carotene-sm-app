import { LeadConvertMemberSelect } from "@/features/crm/components/LeadConvertMemberSelect";
import { CONVERT_NO_OWNER, CONVERT_PROJECT_TYPES } from "@/features/crm/constants/leadConvert";
import type { LeadConvertFieldsProps } from "@/features/crm/types/dialogComponents";
import type { ConvertProjectType } from "@/features/crm/types/leadActionTypes";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Type and manager of the first project. */
export function LeadConvertProjectFields({ values, onFieldChange, memberOptions }: LeadConvertFieldsProps) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Select value={values.projectType} onValueChange={(value) => onFieldChange("projectType", value as ConvertProjectType)}>
        <SelectTrigger className="h-9 w-full" aria-label="Project type">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="z-[90]">
          {CONVERT_PROJECT_TYPES.map((item) => (
            <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <LeadConvertMemberSelect
        value={values.managerId || CONVERT_NO_OWNER}
        onChange={(id) => onFieldChange("managerId", id === CONVERT_NO_OWNER ? "" : id)}
        ariaLabel="Project manager"
        noneLabel="No project manager"
        memberOptions={memberOptions}
        className="h-9 w-full"
      />
    </div>
  );
}
