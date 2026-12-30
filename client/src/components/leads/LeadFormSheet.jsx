import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LeadFormMainFields } from "@/components/leads/LeadFormMainFields";
import { LeadFormDetailFields } from "@/components/leads/LeadFormDetailFields";
import { LeadFollowUpPicker } from "@/components/leads/LeadFollowUpPicker";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { LeadFormStageFields } from "@/components/leads/LeadFormStageFields";
import { MoreDetails } from "@/components/shared/MoreDetails";
import { FormSheet } from "@/components/shared/FormSheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { createLead, findLeadDuplicates, updateLead } from "@/services/leads/leadsService";
import { emptyLeadFormValues, leadToFormValues, toLeadData } from "@/utils/leads/leadForm";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a lead: the few needed fields first, the rest under "More details". lead: null adds a new one.
// Show it only while it is open
export function LeadFormSheet({ lead, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { settings } = useCrmSettings();
  const [savedValues] = useState(() =>
    lead ? leadToFormValues(lead) : emptyLeadFormValues(teamMemberId ?? "", settings.follow_up_offset_days),
  );
  const [values, setValues] = useState(savedValues);
  // The phone and email to look for, set when one of those fields loses focus
  const [contact, setContact] = useState(null);

  // Find leads and clients with the same contact details. It is only a hint, so an error shows nothing
  const duplicatesQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_DUPLICATES(contact, lead?.id),
    queryFn: () => findLeadDuplicates({ ...contact, exclude_lead_id: lead?.id }),
    enabled: contact !== null,
  });

  // Save the lead using the leads API
  const saveMutation = useMutation({
    mutationFn: () => {
      const data = toLeadData(values, lead);
      return lead ? updateLead(lead.id, data) : createLead(data);
    },
    onSuccess: (saved) => {
      const savedText = `"${saved.name}" ${lead ? "updated" : "added"}`;
      if (saved.not_saved.length) {
        const missing = saved.not_saved.join(" and the ");
        showToast("error", `${savedText}, but the ${missing} could not be saved. Add this on the lead page.`);
      } else {
        showToast("success", `${savedText}.`);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  const changeField = (field, value) => setValues((current) => ({ ...current, [field]: value }));
  const checkDuplicates = () => {
    const { phone, phoneCountry, email } = values;
    setContact(phone.trim() || email.trim() ? { phone, phone_country: phoneCountry, email } : null);
  };

  const fieldProps = { values, onFieldChange: changeField, disabled: isSaving };

  return (
    <FormSheet
      title={lead ? "Edit lead" : "Add lead"}
      description={lead ? lead.name : "Fill in a name, a phone number or email, and a source. You can add the rest later."}
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={values.name.trim() !== ""}
      saveLabel={lead ? "Save" : "Add lead"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <LeadFormMainFields {...fieldProps} duplicates={duplicatesQuery.data ?? []} onContactBlur={checkDuplicates} />
      {/* An existing lead gets its follow-up note on its own page */}
      {isOpenStage(values.stage) ? (
        <LeadFollowUpPicker
          value={values.followUp}
          onChange={(followUp) => changeField("followUp", followUp)}
          note={values.followUpNote}
          onNoteChange={lead ? undefined : (note) => changeField("followUpNote", note)}
          disabled={isSaving}
        />
      ) : null}
      <MoreDetails isOpen={lead !== null}>
        <LeadFormStageFields {...fieldProps} />
        <LeadFormDetailFields {...fieldProps} isEditing={lead !== null} />
      </MoreDetails>
    </FormSheet>
  );
}
