import { LeadFollowUpPicker } from "@/features/crm/components/LeadFollowUpPicker";
import type { LeadDialogFieldsProps } from "@/features/crm/types/components";
import { isOpenStage } from "@/features/crm/utils/leadStageUtils";

/** Next follow-up for open leads. Its note is asked when adding; later it is edited on the lead page. */
export function LeadDialogFollowUpField({ values, onFieldChange, isEditing, disabled = false }: LeadDialogFieldsProps) {
  if (!isOpenStage(values.stage)) return null;

  return (
    <div className="sm:col-span-2">
      <LeadFollowUpPicker
        value={values.followUp}
        onChange={(followUp) => onFieldChange("followUp", followUp)}
        note={values.followUpNote}
        onNoteChange={isEditing ? undefined : (note) => onFieldChange("followUpNote", note)}
        disabled={disabled}
      />
    </div>
  );
}
