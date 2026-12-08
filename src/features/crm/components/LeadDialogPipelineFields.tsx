import { LeadFollowUpPicker } from "@/features/crm/components/LeadFollowUpPicker";
import { OTHER_LOST_REASON } from "@/features/crm/constants/crmSettings";
import { lostReasonOptions } from "@/features/crm/utils/lostReasonUtils";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { LEAD_FIELD_LABEL_CLASS } from "@/features/crm/constants/leadFormOptions";
import type { LeadDialogFieldsProps } from "@/features/crm/types/components";
import type { LeadStage } from "@/features/crm/types/types";
import { isOpenStage, needsLostReason } from "@/features/crm/utils/leadStageUtils";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { ComboBox } from "@/shared/components/ComboBox";

/** Source · Campaign · Stage · Owner · Next follow-up · Lost reason. */
export function LeadDialogPipelineFields({
  values,
  onFieldChange,
  ownerOptions,
  canChangeOwner,
  disabled = false,
}: LeadDialogFieldsProps) {
  const { stages, picklistOptions } = useCrmConfig();
  const toOptions = (type: "source") =>
    picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  return (
    <>
      <div className={LEAD_FIELD_LABEL_CLASS}>
        <span>Source *</span>
        <div className="mt-2">
          <ComboBox
            value={values.source}
            onChange={(source) => onFieldChange("source", source)}
            options={toOptions("source")}
            placeholder="Pick a source"
            listTitle="Source"
            disabled={disabled}
            openDownward
          />
        </div>
      </div>
      <label className={LEAD_FIELD_LABEL_CLASS}>
        Campaign
        <input
          value={values.campaign}
          onChange={(event) => onFieldChange("campaign", event.target.value)}
          placeholder="e.g. Diwali offer – Hyderabad"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>
      <div className={LEAD_FIELD_LABEL_CLASS}>
        <span>Stage *</span>
        <div className="mt-2">
          <ComboBox
            value={values.stage}
            onChange={(stage) => stage && onFieldChange("stage", stage as LeadStage)}
            options={stages.map((item) => ({ value: item.key, label: item.label }))}
            listTitle="Stage"
            disabled={disabled}
            openDownward
          />
        </div>
      </div>
      <div className={LEAD_FIELD_LABEL_CLASS}>
        <span>Owner *</span>
        <div className="mt-2">
          <ComboBox
            value={values.ownerId}
            onChange={(ownerId) => onFieldChange("ownerId", ownerId)}
            options={ownerOptions}
            placeholder="Pick an owner"
            listTitle="Owner"
            disabled={disabled || !canChangeOwner}
            openDownward
          />
        </div>
      </div>
      {isOpenStage(values.stage) ? (
        <div className="sm:col-span-2">
          <LeadFollowUpPicker
            value={values.followUp}
            onChange={(followUp) => onFieldChange("followUp", followUp)}
            disabled={disabled}
          />
        </div>
      ) : null}
      {needsLostReason(values.stage) ? (
        <div className={cn(LEAD_FIELD_LABEL_CLASS, "sm:col-span-2")}>
          <span>Lost reason *</span>
          <div className="mt-2">
            <ComboBox
              value={values.lostReason}
              onChange={(reason) => onFieldChange("lostReason", reason)}
              options={lostReasonOptions(picklistOptions("lost_reason"), values.stage)}
              placeholder="Pick a reason"
              listTitle="Lost reason"
              disabled={disabled}
              openDownward
            />
          </div>
        </div>
      ) : null}
      {needsLostReason(values.stage) && values.lostReason === OTHER_LOST_REASON ? (
        <label className={cn(LEAD_FIELD_LABEL_CLASS, "sm:col-span-2")}>
          Lost note
          <input
            value={values.lostNote}
            onChange={(event) => onFieldChange("lostNote", event.target.value)}
            placeholder="What happened?"
            className={formFieldClassName}
            disabled={disabled}
          />
        </label>
      ) : null}
    </>
  );
}
