import { LeadFollowUpPicker } from "@/components/leads/LeadFollowUpPicker";
import { LeadOutcomePicker } from "@/components/leads/LeadOutcomePicker";
import { MoreDetails } from "@/components/shared/MoreDetails";
import { SelectField } from "@/components/shared/SelectField";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";

// The fields for a call: how it went, the notes, the next follow-up when the lead needs one, and the rest under "More details"
export function LogCallFields({ values, onFieldChange, needsNextStep, disabled }) {
  const { ownerOptions } = useCrmMembers();

  return (
    <>
      <div className="space-y-2">
        <span className={FIELD_LABEL_CLASS}>Outcome *</span>
        <LeadOutcomePicker
          value={values.outcome}
          onChange={(outcome) => onFieldChange("outcome", outcome)}
          disabled={disabled}
        />
      </div>
      <label className={FIELD_LABEL_CLASS}>
        Call notes
        <textarea
          value={values.note}
          onChange={(event) => onFieldChange("note", event.target.value)}
          placeholder="What do they need? What did you promise?"
          rows={3}
          disabled={disabled}
          className={formFieldClassName}
        />
      </label>
      {needsNextStep ? (
        <LeadFollowUpPicker
          value={values.followUp}
          onChange={(followUp) => onFieldChange("followUp", followUp)}
          note={values.followUpNote}
          onNoteChange={(note) => onFieldChange("followUpNote", note)}
          disabled={disabled}
        />
      ) : null}
      <MoreDetails>
        <label className={FIELD_LABEL_CLASS}>
          Duration (minutes)
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={values.minutes}
            onChange={(event) => onFieldChange("minutes", event.target.value)}
            disabled={disabled}
            className={formFieldClassName}
          />
        </label>
        <SelectField
          label="Called by"
          value={values.ownerId}
          onChange={(ownerId) => onFieldChange("ownerId", ownerId)}
          options={ownerOptions}
          disabled={disabled}
        />
      </MoreDetails>
    </>
  );
}
